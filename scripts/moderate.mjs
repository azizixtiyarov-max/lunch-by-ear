// Local editor tool. Nothing is published merely by submitting a note.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const [command='help',id,output]=process.argv.slice(2);
if(command==='help'||command==='--help'){
  console.log(`Lunch by Ear local editor\n\nStart npm run dev once to create and migrate the inbox.\n\nnode scripts/moderate.mjs list                 Pending recommendations\nnode scripts/moderate.mjs show ID              Inspect all details\nnode scripts/moderate.mjs photo ID output.jpg  Export submitted photo for review\nnode scripts/moderate.mjs approve ID           Publish a checked note to the local feed\nnode scripts/moderate.mjs archive ID           Remove a note from the feed\nnode scripts/moderate.mjs reports              Pending correction reports\nnode scripts/moderate.mjs resolve ID           Mark a checked correction resolved\n\nBefore approving, check the price/date, sharing count, dish/place links, and photo credit/permission. Edit listing source files separately when resolving a correction.\nThe database is .local/preview.sqlite unless LUNCH_PREVIEW_DB is set.`);
  process.exit(0);
}
const filename=process.env.LUNCH_PREVIEW_DB||resolve(root,'.local/preview.sqlite');
if(!existsSync(filename))throw new Error('No inbox database. Run npm run dev first.');
const db=new DatabaseSync(filename);
try{
  if(command==='list')console.table(db.prepare("SELECT id,dish,shop,price_fen/100.0 AS total, diners,paid_on,status FROM recommendations WHERE status='pending' ORDER BY submitted_at").all());
  else if(command==='reports')console.table(db.prepare("SELECT * FROM listing_reports WHERE status='pending' ORDER BY submitted_at").all());
  else if(command==='show'){
    const row=db.prepare('SELECT * FROM recommendations WHERE id=?').get(id)||db.prepare('SELECT * FROM listing_reports WHERE id=?').get(id);
    if(!row)throw new Error('Record not found.');
    if(row.photo)row.photo=`[${row.photo.length} characters; use photo command to inspect]`;
    console.log(JSON.stringify(row,null,2));
  }else if(command==='photo'){
    const row=db.prepare('SELECT photo FROM recommendations WHERE id=?').get(id);
    if(!row?.photo||!output)throw new Error('Supply a note with a photo and an output filename.');
    const path=resolve(output);
    writeFileSync(path,Buffer.from(row.photo.split(',')[1],'base64'),{flag:'wx'});
    console.log('Photo written to '+path);
  }else if(command==='approve'||command==='archive'){
    const result=db.prepare('UPDATE recommendations SET status=? WHERE id=?').run(command==='approve'?'approved':'archived',id);
    if(!result.changes)throw new Error('Recommendation not found.');
    console.log(command==='approve'?'Recommendation approved for the local public feed.':'Recommendation archived.');
  }else if(command==='resolve'){
    const result=db.prepare("UPDATE listing_reports SET status='resolved' WHERE id=?").run(id);
    if(!result.changes)throw new Error('Report not found.');
    console.log('Report marked resolved.');
  }else throw new Error('Unknown command. Use --help.');
}finally{db.close();}
