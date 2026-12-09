# Lunch by Ear

Lunch by Ear is a bilingual food guide for students at Duke Kunshan University. If you know what you want to eat, you can find a branch in Kunshan that serves it. If you know where you’re going, you can listen to the Mandarin order on the way and show it at the counter when you arrive.

**[Open the live website](https://lunch-by-ear-kunshan.aai4572280.chatgpt.site/)** · [Try a dish](https://lunch-by-ear-kunshan.aai4572280.chatgpt.site/#meal/aozao-noodles) · [Open the offline phrasebook](https://lunch-by-ear-kunshan.aai4572280.chatgpt.site/phrasebook.html)

## Try it on your phone

1. Open **Dishes** and search for **红油爆鱼面** or **Aozao**. Select **Fried-fish Aozao noodles**. You can search the catalog in English, Chinese, or pinyin and narrow it by area, cuisine, or dietary preference.
2. On the dish page, play the Mandarin order or tap **Slow** to practice at 0.75× speed. Follow the Chinese characters and pinyin, then choose **Takeaway** under **Add a request**. Tap **Show to staff** to display the whole order in large Chinese text. This also works with the sound off.
3. Scroll to **Where to look**, choose a branch such as **Aozao Noodle House · Tinglin Road**, and open **Amap** or **Apple Maps** for directions. Tap **Save** to keep a dish or place on this device.

If you want to explore by ear, start on **Home**. Play one of five recreated kitchen sounds or read its written clue, guess the dish, then reveal it and hear how to order. The pronunciation clips use a synthesized Mandarin voice. For use offline, download the phrasebook from the homepage. Its 11 phrases include Chinese text, pinyin, English meanings, and audio in a single HTML file.

## Places, prices, and student notes

- **Places & Map** covers 23 dining locations across Kunshan. The guide has 43 dishes and marks 11 locations with sourced map pins. Check the source on a listing for its branch details.
- **Dishes** offers budgets under ¥15, ¥25, and ¥40. **Eating alone** compares the full order total. **Sharing** compares the price per diner. Budget matches use reviewed purchases from the past 90 days. To try the controls with three fictional purchases, select **Use sample prices**.
- **Student Notes** shows approved contributions. Use **Share your usual** to submit a dish, branch, date, total paid, number of diners, and a tip. You can attach a credited photo. Use **Report a change** on a place listing to flag an outdated detail.
- **Groceries** includes seven shopping locations, from the campus FamilyMart to supermarkets and a fresh market farther from DKU. Open **Order groceries** or a dish’s **Find delivery** link to choose a service. The service checks availability for your address and handles payment.

## Run the project locally

Use Git and Node.js **22.13 or newer** with built-in SQLite support. The preview runs directly from the clone.

```sh
git clone https://github.com/azizixtiyarov-max/lunch-by-ear.git
cd lunch-by-ear
npm run dev
```

Open [the local preview](http://127.0.0.1:4173/) in your browser. To edit in VS Code, choose **File → Open Folder** and select the cloned `lunch-by-ear` folder. Save your frontend changes and refresh the browser. Restart the server after changing backend code or database migrations.

Press **Ctrl+C** in the terminal to stop the server. If port 4173 is busy, run `npm run dev -- 4174` and open [the preview on port 4174](http://127.0.0.1:4174/).

## Edit, check, and build

| To change | Start here |
| --- | --- |
| Dishes, restaurant branches, or areas | [Dish data](dist/data.js), [places](dist/places.js), [Kunshan catalog](dist/kunshan-catalog.js) |
| Ordering phrases, playback, or translations | [Phrase text](dist/phrases.js), [audio controls](dist/practice.js), [language settings](dist/i18n.js) |
| Page layout, navigation, or styling | [Page markup](dist/index.html), [page behavior](dist/app.js), [shared styles](dist/site.css), [homepage layout](dist/guide-layout.css) |
| Photo credits or map evidence | [Food photos](dist/food-photos.js), [map sources](dist/place-evidence.js) |
| Grocery stores or delivery links | [Shopping directory](dist/shopping.js) |
| Student submissions | [Submission form and feed](dist/community.js), [backend](worker/community.mjs), [database migrations](drizzle/) |

Run `npm run check` to verify the catalog, search, budget filters, saved items, and community workflow. Run `npm run build` to regenerate the standalone phrasebook and the deployable Worker at `dist/server/index.js`. The public site has a separate deployment step.

The first local preview creates a SQLite inbox at `.local/preview.sqlite`. To inspect pending local submissions, run `node scripts/moderate.mjs list`. Local approvals appear in your local preview. The editor guide covers photo review, approval, and corrections. [Local editor guide](LOCAL-EDITOR.txt) · [File-by-file editing guide](START-HERE.txt)

## Project documents

Aziz developed Lunch by Ear for the community-engaged web platform prompt. The proposal describes the original plan. The final report traces the changes and reflects on classmates’ feedback about sound, images, and ordering on a phone.

- **Project proposal** — [PDF](output/pdf/Lunch-by-Ear-Final-Project-Proposal.pdf) · [Word](output/docx/Lunch-by-Ear-Final-Project-Proposal.docx)
- **Final project report** — [PDF](output/pdf/Lunch-by-Ear-Final-Project-Report.pdf) · [Word](output/docx/Lunch-by-Ear-Final-Project-Report.docx)
