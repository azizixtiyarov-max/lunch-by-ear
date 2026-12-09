const fieldLimits = {dish:80,chineseName:80,shop:100,directions:180,tip:420,sound:180,credit:80,mealId:80,placeId:80};
const required = new Set(['dish','shop','directions','tip']);
const requestIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const slugPattern = /^[a-z0-9-]*$/;
const maxBody = 370000;
function reply(status,value,headers={}) {return Response.json(value,{status,headers:{'Cache-Control':'no-store',...headers}});}
function validPhoto(photo) {
  if (!photo) return true;
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo);
  if (!match || photo.length>350000 || match[2].length%4!==0) return false;
  let binary;
  try {binary=atob(match[2]);} catch {return false;}
  if(binary.length<12) return false;
  if(match[1]==='jpeg')return binary.charCodeAt(0)===255&&binary.charCodeAt(1)===216&&binary.charCodeAt(2)===255;
  if(match[1]==='png')return binary.slice(0,8)==='\x89PNG\r\n\x1a\n';
  return binary.slice(0,4)==='RIFF'&&binary.slice(8,12)==='WEBP';
}
function validateNote(input) {
  const note={id:input.id.toLowerCase()};
  for(const [key,max] of Object.entries(fieldLimits)) {
    const value=input[key]??'';
    if(typeof value!=='string')return {error:'Check the recommendation fields.'};
    note[key]=value.trim();
    if(note[key].length>max||(required.has(key)&&!note[key]))return {error:'Fill in the required fields within the character limits.'};
  }
  if(!slugPattern.test(note.mealId)||!slugPattern.test(note.placeId))return {error:'Choose a listed dish or place, or leave the link blank.'};
  if(!Number.isInteger(input.priceFen)||input.priceFen<1||input.priceFen>100000)return {error:'The total paid must be between ¥0.01 and ¥1,000.'};
  const diners=input.diners??1;
  if(!Number.isInteger(diners)||diners<1||diners>20)return {error:'Choose between 1 and 20 people sharing this order.'};
  const paidOn=input.paidOn;
  const date=typeof paidOn==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(paidOn)?new Date(paidOn+'T00:00:00Z'):null;
  const today=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  if(!date||Number.isNaN(date.valueOf())||date.toISOString().slice(0,10)!==paidOn||paidOn>today||paidOn<'1900-01-01')return {error:'Choose the date you paid, today or earlier.'};
  const photo=input.photo??'';
  const photoKind=input.photoKind??'food';
  if(typeof photo!=='string'||!validPhoto(photo)||!['food','storefront','menu'].includes(photoKind))return {error:'Choose a small JPEG, PNG or WebP photograph.'};
  if(photo&&(input.photoConsent!==true||!note.credit))return {error:'Add a photo credit and confirm permission to share the photograph.'};
  return {note:{...note,priceFen:input.priceFen,paidOn,diners,photo,photoKind,photoConsent:photo?1:0}};
}
async function submitNote(input,db) {
  const {error,note}=validateNote(input);if(error)return reply(400,{error});
  const columns=['id','dish','chinese_name','shop','directions','price_fen','paid_on','student_tip','sound_note','diners','meal_id','place_id','credit','photo','photo_kind','photo_consent'];
  const values=[note.id,note.dish,note.chineseName,note.shop,note.directions,note.priceFen,note.paidOn,note.tip,note.sound,note.diners,note.mealId,note.placeId,note.credit,note.photo,note.photoKind,note.photoConsent];
  const insert=await db.prepare('INSERT INTO recommendations ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+') ON CONFLICT(id) DO NOTHING').bind(...values).run();
  if(insert.meta?.changes===0){
    const prior=await db.prepare('SELECT status FROM recommendations WHERE '+columns.map(c=>c+'=?').join(' AND ')).bind(...values).first();
    if(!prior)return reply(409,{error:'An earlier version was already received. Submit the changed note with a new identifier.'});
    return reply(200,{id:note.id,status:prior.status});
  }
  return reply(201,{id:note.id,status:'pending'});
}
async function submitReport(input,db) {
  const placeId=typeof input.placeId==='string'?input.placeId.trim():'';
  const detail=typeof input.detail==='string'?input.detail.trim():'';
  if(!placeId||placeId.length>80||!slugPattern.test(placeId)||detail.length<5||detail.length>500)return reply(400,{error:'Choose a place and describe the change in 5–500 characters.'});
  const id=input.id.toLowerCase();
  const result=await db.prepare('INSERT INTO listing_reports (id,place_id,detail) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,placeId,detail).run();
  if(result.meta?.changes===0){
    const prior=await db.prepare('SELECT status FROM listing_reports WHERE id=? AND place_id=? AND detail=?').bind(id,placeId,detail).first();
    if(!prior)return reply(409,{error:'An earlier version of this report was already received.'});
    return reply(200,{id,status:prior.status});
  }
  return reply(201,{id,status:'pending'});
}
export async function handleCommunity(request,env) {
  const url=new URL(request.url);
  if(url.pathname!=='/api/community')return reply(404,{error:'Page not found.'});
  const origin=request.headers.get('origin');
  if(origin&&origin!==url.origin)return reply(403,{error:'Please open the form on this site.'});
  if(!['GET','POST'].includes(request.method))return reply(405,{error:'Method unavailable.'},{Allow:'GET, POST'});
  if(!env.DB)return reply(503,{accepting:false,error:'The recommendation inbox is unavailable.'});
  try{
    if(request.method==='GET'){
      if(url.searchParams.get('view')==='approved'){
        const result=await env.DB.prepare("SELECT id,dish,chinese_name AS chineseName,shop,directions,price_fen AS priceFen,paid_on AS paidOn,student_tip AS tip,sound_note AS sound,diners,meal_id AS mealId,place_id AS placeId,credit,photo,photo_kind AS photoKind,status FROM recommendations WHERE status='approved' ORDER BY paid_on DESC,submitted_at DESC LIMIT 50").all();
        return reply(200,{accepting:true,recommendations:result.results??[]});
      }
      await env.DB.prepare('SELECT id FROM recommendations LIMIT 1').first();
      return reply(200,{accepting:true});
    }
    if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply(415,{error:'Send a JSON recommendation.'});
    if(Number(request.headers.get('content-length'))>maxBody)return reply(413,{error:'This recommendation is too large.'});
    let input;
    try{
      const reader=request.body?.getReader();if(!reader)return reply(400,{error:'This recommendation could not be read.'});
      const chunks=[];let size=0;
      for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBody){await reader.cancel();return reply(413,{error:'This recommendation is too large.'});}chunks.push(value);}
      const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
      input=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    }catch{return reply(400,{error:'This recommendation could not be read.'});}
    if(!input||typeof input!=='object'||!requestIdPattern.test(input.id||''))return reply(400,{error:'Please reload the form and try again.'});
    if(input.kind==='report')return await submitReport(input,env.DB);
    if(input.kind&&input.kind!=='recommendation')return reply(400,{error:'Unknown submission type.'});
    return await submitNote(input,env.DB);
  }catch{return reply(503,{accepting:false,error:'The inbox could not confirm your submission. Your draft is still here.'});}
}
