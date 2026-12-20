---
title: Projects
icon: fa-solid fa-mobile-screen-button
---

# Projects

These are my most recent apps, the ones published on Google Play. They are not everything I have built: more projects live on [GitHub](https://github.com/ASHWINI-GUPTA).

Pick one.

### Follow-ups

- [💳 Tell me about Card Nudge](#card-nudge)
- [🔤 Tell me about What's That Word?](#wtf)
- [🐙 Where are your other projects?](#more)
- [🛠️ How are they built?](#stack)

## Card Nudge {#card-nudge}

<!-- thinking: Reading projects/README.md | Finding the Card Nudge screenshots -->

![Card Nudge icon](assets/images/projects/card-nudge-icon.webp)

**Card Nudge** helps you stay ahead of your credit card dues, gently. All your cards live in one place, and it nudges you before a bill is due instead of after.

- 🏦 **Every card in one place**: bank, last 4 digits, billing cycle, due date and limit.
- 🔔 **Smart reminders**: a notification 3 days before the due date and again on the day, plus a daily insight at the time you pick.
- 📩 **Bill detection (Android)**: reads bank SMS and payment-app notifications and suggests new dues and payments. Nothing is added until you confirm it.
- 📊 **Dashboard**: calendar and list of due dates, colour-coded status, total dues and utilisation.

![Card Nudge dashboard](assets/images/projects/card-nudge-01-dashboard.webp)
![Card Nudge wallet](assets/images/projects/card-nudge-02-wallet.webp)
![Card Nudge card details](assets/images/projects/card-nudge-03-card-details.webp)
![Card Nudge dues](assets/images/projects/card-nudge-04-dues.webp)
![Card Nudge bill detection](assets/images/projects/card-nudge-05-bill-detection.webp)
![Card Nudge spend analysis](assets/images/projects/card-nudge-06-spend-analysis.webp)
![Card Nudge EMI calculator](assets/images/projects/card-nudge-07-emi-calculator.webp)
![Card Nudge settings](assets/images/projects/card-nudge-08-settings.webp)

[Get it on Google Play](https://play.google.com/store/apps/details?id=in.fnlsg.card)

Website: [nudge.fnlsg.in](https://nudge.fnlsg.in/). The code is on [GitHub](https://github.com/ASHWINI-GUPTA/Card-Nudge).

### Follow-ups

- [🔔 How does bill detection work?](#bills)
- [🔤 Show me What's That Word?](#wtf)
- [🛠️ How are they built?](#stack)

## How does bill detection work? {#bills}

<!-- thinking: Recalling the privacy design | Summarising the flow -->

It watches for card messages and turns them into suggestions you approve.

- **No templates.** Any card message with bill or payment wording lands in a *Detected bills* inbox. Whatever can be read is filled in; you complete the rest.
- **You stay in control.** Nothing is added or marked paid until you confirm it, and every change can be undone.
- **Smart matching.** It finds the card from its last 4 digits, and reminders for a bill you already track never create duplicates.
- **Partial payments** are recorded as such, and later payments add up.
- **Private.** It is off by default and everything stays on your phone. It only uses Android notification access, not the `READ_SMS` permission, and it never imports old messages or saves OTPs.

![Card Nudge bill detection](assets/images/projects/card-nudge-05-bill-detection.webp)

### Follow-ups

- [↩️ Back to Card Nudge](#card-nudge)
- [🛠️ How are they built?](#stack)
- [🔤 Show me What's That Word?](#wtf)

## What's That Word? {#wtf}

<!-- thinking: Reading projects/README.md | Finding the WTF screenshots -->

![What's That Word icon](assets/images/projects/wtf-icon.webp)

**What's That Word?** (WTF for short) turns curiosity into vocabulary. You meet interesting words all day in books, shows and conversations. WTF gives you one simple place to capture them, understand them and actually remember them.

- 🔎 **Discover**: meanings, pronunciation and useful information for a word you came across.
- 📚 **Collect**: save the words you like and build collections you can revisit.
- 📈 **Grow**: watch your vocabulary build up over time.
- 🧠 **Practice**: quick, personalised quizzes made from your own collections.

![WTF discover words](assets/images/projects/wtf-01-discover.webp)
![WTF your words in one place](assets/images/projects/wtf-02-collections.webp)
![WTF vocabulary progress](assets/images/projects/wtf-03-progress.webp)
![WTF vocabulary quiz](assets/images/projects/wtf-04-quiz.webp)
![WTF learn from mistakes](assets/images/projects/wtf-05-mistakes.webp)
![WTF settings](assets/images/projects/wtf-06-settings.webp)

[Get it on Google Play](https://play.google.com/store/apps/details?id=in.fnlsg.wtf)

Website: [wtf.fnlsg.in](https://wtf.fnlsg.in/).

### Follow-ups

- [🧩 How does it help me remember?](#remember)
- [💳 Show me Card Nudge](#card-nudge)
- [🛠️ How are they built?](#stack)

## How does WTF help me remember words? {#remember}

<!-- thinking: Reading projects/README.md | Summarising the learning loop -->

It is meant to feel like a playful personal word collection, not a dictionary or a school app.

1. **Capture** a word the moment you meet it.
2. **Understand** it: meaning, pronunciation and useful details.
3. **Quiz yourself** on the collections you chose, in a few quick questions.
4. **Revisit your mistakes**, so the hard words get another turn.

You can also pick your language (English or Hindi), theme, notifications and learning preferences.

![WTF vocabulary quiz](assets/images/projects/wtf-04-quiz.webp)

### Follow-ups

- [↩️ Back to What's That Word?](#wtf)
- [💳 Show me Card Nudge](#card-nudge)
- [🛠️ How are they built?](#stack)

## Where are your other projects? {#more}

<!-- thinking: Reading projects/README.md | Pointing to GitHub -->

These two are just the recent ones I have published on Google Play. The rest of my projects, big and small, are on my [GitHub profile](https://github.com/ASHWINI-GUPTA), so that is the best place to look around.

My day job is different: at DeltaX I lead **[Birdigo](https://birdigo.com)**, a CRM platform, and I'm involved in **[DeltaX One Messaging](https://messaging.deltax.one)**. Those are company products, so they are not on my GitHub.

### Follow-ups

- [💳 Show me Card Nudge](#card-nudge)
- [🔤 Show me What's That Word?](#wtf)
- [📇 What do you build at work?](experience#products)

## How are they built? {#stack}

<!-- thinking: Reading pubspec.yaml | Comparing the two stacks -->

Both are **Flutter** apps written in Dart, with **Riverpod** for state and **Hive** for local storage.

- **Card Nudge**: offline-first, with GoRouter for navigation, Supabase for sync and Google or GitHub sign-in, and local notifications for reminders. Material 3 in light and dark.
- **What's That Word?**: Firebase (sign-in with Google and Firestore), text-to-speech for pronunciation, local notifications, and English and Hindi translations.

Same idea in both: keep the app fast and useful on the phone first.

The same Flutter skills go into my day job: Birdigo's iOS and Android apps and DeltaX One Messaging's native apps are Flutter too.

### Follow-ups

- [📱 Where else do you use Flutter?](work#flutter)
- [💳 Show me Card Nudge](#card-nudge)
- [🔤 Show me What's That Word?](#wtf)
- [👋 How can I reach you?](contact)
