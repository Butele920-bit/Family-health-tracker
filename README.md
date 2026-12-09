# Family Health Home 🏡

A small website that helps our family stay healthy, one habit at a time.

Open `index.html` in any browser (phone or computer). No installation, no accounts, no internet needed.

## What's inside

### 🍳 Mom's Clean Kitchen
- A daily **kitchen hygiene checklist** in 4 stages: before cooking, preparing food, cooking and storing, after cooking
- A **"Why?"** button on every step explains how it protects the family's health
- Daily score, clean-day streak, and a 7-day chart
- A kitchen tip of the day and a personal thank-you message from the family
- You can add your own steps or remove steps in **Settings**
- 🆕 **Question of the day**: a short food-safety quiz with the answer explained
- 🆕 **Weekly deep clean** list (fridge, cutting boards, sponge, towels…), resets every Monday
- 🆕 **Rewards** earned with clean kitchen days (e.g. 7 days = the family cooks dinner for Mom)

### 💪 Brother's Training Zone
- A **beginner-friendly workout for each day of the week** (walking, bodyweight strength, cardio, rest day)
- A built-in **timer** with a beep for planks, walks and stretches
- **Healthy-habit checklist** (no sugary drinks, vegetables, no late snacks, sleep) and a **water tracker**
- **Weight log** with a progress chart and a goal bar
- **Points, levels, badges and streaks** to stay motivated, plus a quote of the day and a message from the family
- 🆕 **Guided workout**: one exercise at a time, with how-to steps, a timer, rest breaks and automatic check-off
- 🆕 **"How?"** instructions for every exercise
- 🆕 **Smart food swaps** and the plate rule
- 🆕 **Rewards** earned with points (e.g. 300 points = choose the movie for family night)

### 🏠 Home (new in version 2)
- **Still to do today** list for the whole family
- **Monthly calendar** for both Mom and brother
- **📤 Share to family chat** button that sends today's progress to WhatsApp or other apps

### Also new in version 2
- Forgot to tick something? Switch to **Yesterday** on the kitchen or fitness checklist
- **Install as an app** and use offline when the site is hosted online (e.g. GitHub Pages)
- Data from version 1 carries over automatically

### New in version 3
- 🔗 **Family sync**: tap *Send my progress* in Settings and send it in the family chat. Whoever opens it gets that progress merged into their phone, so one phone can show the whole family. Nothing is uploaded anywhere.
- ⏰ **Daily reminders**: adds repeating reminders to the phone's own calendar (kitchen checklist, workout, Saturday deep clean, Monday weigh-in), so they work even when the site is closed.
- 🔤 **A+ button** for bigger text, and 🔊 **Read aloud** for kitchen tips and the quiz
- 🗣️ **Voice coach** in the guided workout: announces each exercise, rest breaks and when he's halfway
- 📶 **Workout levels** (Easy → Normal → Strong). The site suggests leveling up after 10 workout days in 2 weeks.
- 🏅 **Badges for Mom** and a **This week vs last week** report on Home

### ⚙️ Settings
- Names, goal weight, kg/lb, workout level, text size, voice coach, rest time between exercises, and personal messages
- Add or remove rewards
- Edit the kitchen checklist
- Download and restore a backup (data is stored in the browser on each device)

## Using it every day
- Put it on each person's phone: open the page, then use **Share → Add to Home Screen** (iPhone) or **⋮ → Add to Home screen** (Android).
- Progress is saved **on that device only**. Mom should use her phone and your brother should use his.
- To put it online for free, enable **GitHub Pages** for this repo (Settings → Pages → deploy from branch, root folder).

> ⚠️ The workouts are gentle, beginner-level suggestions. Check with a doctor before starting a new exercise or weight-loss plan.

## For developers
Automated check of the main features (needs Playwright with Chromium):

```
node tests/smoke.cjs
```
