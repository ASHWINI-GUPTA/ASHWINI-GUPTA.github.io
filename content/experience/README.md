---
title: Experience
icon: fa-solid fa-laptop
---

# Experience

I've spent my whole career at **DeltaX**, growing from Product Engineer to Senior Product Engineer / Technical Lead. I lead **Birdigo**, a CRM platform, and I am also involved in **DeltaX One Messaging**, a separate business messaging product.

Where would you like to start? 🚀

### Follow-ups

- [🧑‍💻 What do you do today?](#now)
- [📇 What is Birdigo?](#birdigo)
- [💬 What is DeltaX One Messaging?](#messaging)
- [🏆 Biggest things you've shipped?](#shipped)

## What do you do today? {#now}

<!-- thinking: Reading experience/README.md | Finding the current role | Putting the recent work first -->

**Senior Product Engineer / Technical Lead** · DeltaX · 2022 to present

I lead a team of .NET and Flutter developers to design and deliver scalable, high-performance applications for Birdigo. Recent work:

- ☸️ Moved Birdigo fully onto **Kubernetes**: our own cluster on Hetzner Cloud, a managed cluster on Akamai India, geo redundancy for critical services and around **99% uptime**.
- 🐇 Made the platform more resilient with **RabbitMQ** queues, **DragonflyDB** and centralised logging.
- 📞 Launched **VoIP calling** in Birdigo, running on our own telephony provider.
- 🤖 Lead the **chat and voice bot platform** (OpenAI and Gemini Live), and the AI insights, actions and suggestions in Birdigo that run on open-source models on RunPod.
- 💬 Involved in **DeltaX One Messaging**, a business messaging app for web, desktop, iOS and Android.

And the foundations I built along the way:

- 🔐 A secure **OAuth 2.0** and **OpenID Connect** authentication and authorization app, with SSO and token-based access control.
- ⚡ A **highly available webhook system**, so no events are left behind.
- ☁️ The **Birdigo Form Embed**, a globally distributed lead collection form powered by a CDN.
- 💬 **Real-Time Messaging (RTM)** across Birdigo's app and web portal.

### Follow-ups

- [📇 What is Birdigo?](#birdigo)
- [💬 What is DeltaX One Messaging?](#messaging)
- [☸️ Tell me about the infrastructure work](#infra)
- [🤖 What AI and LLM work have you done?](#ai)

## Which products do you lead? {#products}

<!-- thinking: Reading experience/README.md | Listing the products -->

Two separate products at DeltaX:

- 📇 **[Birdigo](https://birdigo.com)**: a CRM platform. I lead it.
- 💬 **[DeltaX One Messaging](https://messaging.deltax.one)**: a business messaging app, unrelated to Birdigo. I am involved as its product manager.

### Follow-ups

- [📇 What is Birdigo?](#birdigo)
- [💬 What is DeltaX One Messaging?](#messaging)
- [🧑‍💻 What do you do today?](#now)

## Tell me about the infrastructure work {#infra}

<!-- thinking: Reading experience/README.md | Grouping by theme | Keeping the outcomes, not the tool lists -->

A lot of my recent work is about making Birdigo reliable and fast.

- ☸️ **Kubernetes migration**: moved Birdigo fully onto Kubernetes. Containerised the applications, set up Jenkins deployment pipelines, and built control-plane and worker nodes for high availability. It runs on our own cluster on Hetzner Cloud and a managed Kubernetes instance on Akamai India, with some critical workloads on Azure, and around 99% uptime.
- 🛡️ **Fewer failures spreading**: found places where services depended too heavily on each other, and moved background operations to **RabbitMQ** queues so a temporary database or service failure no longer takes down the whole application.
- 🐇 **RabbitMQ on Kubernetes**: set it up and worked on clustering, to improve message-processing availability and avoid relying on a single broker.
- 🐉 **Redis to DragonflyDB**: evaluated alternatives to Redis for better high availability, tested DragonflyDB, and started migrating existing applications with minimal code changes.
- 🔍 **Centralised logging**: set up Elasticsearch and Kibana to bring logs from every service into one place, plus reusable .NET packages so logging is consistent and easier to investigate.
- 📞 **Telephony performance**: spotted network delays between services hosted in Germany and telephony infrastructure in India. Moving the critical telephony services closer to the Indian infrastructure improved response times and the customer experience.

### Follow-ups

- [🤖 What AI and LLM work have you done?](#ai)
- [📇 What is Birdigo?](#birdigo)
- [🏆 Biggest things you've shipped?](#shipped)
- [🧠 How do you approach engineering?](work#approach)

## What AI and LLM work have you done? {#ai}

<!-- thinking: Reading experience/README.md | Separating chat, voice and insights | Checking which models run where -->

AI shows up in a few places across the platform 🤖

- 🛠️ **Bot platform**: I lead the development of our chat and voice bot platform, which is built in **.NET**. The goal is to make bots easier to build and deploy, improve response quality and keep AI costs under control.
- 💬 **Conversational bots**: we use **OpenAI** models for our chat bot needs.
- 🎙️ **Voice bots**: our voice bot platform runs on **Gemini Live** models for real-time conversations, including triage agents.
- 📇 **Birdigo insights**: AI insights, AI actions and AI suggestions in Birdigo are served by open-source models that we run ourselves with **vLLM** on **RunPod**.

### Follow-ups

- [☸️ Tell me about the infrastructure work](#infra)
- [📇 What is Birdigo?](#birdigo)
- [💬 What is DeltaX One Messaging?](#messaging)
- [🤖 AI in what I do](work#ai)

## What is Birdigo? {#birdigo}

<!-- thinking: Reading experience/README.md | Listing the channels | Separating leads, conversations and calling -->

**[Birdigo](https://birdigo.com)** is a CRM platform, in the same space as Salesforce. I lead it. What sets it apart is the **ecosystem of engagement** around the CRM: many ways to reach your customers, all in one place, behind a sleek UI that gets things done quickly.

- 📲 **Conversation channels**: WhatsApp, Instagram, Facebook Messenger and email. Conversations go both ways: you reach out from Birdigo, and customers can reach a brand on its own pages, with the conversation landing in Birdigo for agents to pick up
- ⚡ **Real-time chat**: conversations update live through a **SignalR** server
- 📞 **Calling**: reach customers over a phone call, through **PSTN** or **VoIP**. VoIP is new, and runs on our own telephony provider (the kind of service Exotel offers)
- ✨ **Sleek UI**: built to get things done quickly, on the web and on iOS and Android
- 🎯 **Lead collection**: integrations with Facebook and other sources, plus the **Birdigo Form Embed**. Drop it on your website, or use the embed tags to send leads to the platform
- 📅 **Sales workflow**: manage leads and opportunities, appointments, outreach and calling in one place
- 🤖 **AI**: lots of AI insights, actions and suggestions, powered by open-source models that we run ourselves with **vLLM** on **RunPod**
- 🏢 **Multi-tenant** by design
- 🛠️ **Built with**: .NET 10 backend, Vue web portal, Flutter apps for iOS and Android
- ☁️ **Hosting**: Kubernetes, with our own cluster on Hetzner Cloud and a managed instance on Akamai India, some critical workloads on Azure, geo redundancy for webhooks and the embed, and around 99% uptime

### Follow-ups

- [💬 What is DeltaX One Messaging?](#messaging)
- [☸️ Tell me about the infrastructure work](#infra)
- [🛠️ What does your stack look like?](#stack)
- [🔐 Tell me about the auth system](work#auth)
- [💬 How do conversations and calling work?](work#conversations)

## What is DeltaX One Messaging? {#messaging}

<!-- thinking: Reading experience/README.md | Checking it is separate from Birdigo -->

**[DeltaX One Messaging](https://messaging.deltax.one)** is a separate DeltaX product, unrelated to Birdigo. It is a **business messaging application** for Web, Desktop, Mac, iOS and Android, and I am involved as its product manager.

- 💬 One-to-one and group chats
- 🧵 Threads and mentions
- 🔕 Do Not Disturb
- 🖼️ Media sharing
- 🎥 Voice and video calls, over our own telephony provider
- 🏢 **Multi-tenant** by design
- 🛠️ **Built with**: .NET backend, Vue web on Kubernetes, Electron for Windows and Mac, Flutter for native apps

### Follow-ups

- [🛠️ What does your stack look like?](#stack)
- [📱 What's your Flutter experience?](work#flutter)
- [🤖 What AI and LLM work have you done?](#ai)
- [💬 How do calls and chats work?](work#conversations)

## What does your stack look like? {#stack}

<!-- thinking: Reading experience/README.md | Splitting by product | Checking hosting and clients -->

🧱 Backend is **.NET heavy**, and the whole stack runs on **.NET 10**. The front ends differ by product.

**Birdigo** 📇
- **Web portal**: Vue
- **iOS and Android apps**: Flutter
- **Hosting**: fully on Kubernetes, as two clusters: our own on **Hetzner Cloud** and a managed instance on **Akamai India**. Some critical workloads also run on **Azure**, with around **99% uptime**
- **Geo redundancy** for critical services such as webhooks and the form embed

**DeltaX One Messaging** 💬
- **Web**: Vue, hosted on Kubernetes
- **Desktop (Windows and Mac)**: Electron
- **Native apps**: Flutter
- **Backend**: .NET

### Follow-ups

- [☸️ Tell me about the infrastructure work](#infra)
- [📇 What is Birdigo?](#birdigo)
- [💬 What is DeltaX One Messaging?](#messaging)
- [🌐 And the web and desktop side?](work#web)

## How did it start? {#begin}

<!-- thinking: Rewinding to 2018 -->

**Product Engineer** · DeltaX · 2018 🎓 to 2022

Joined straight out of university and got to build a lot:

- Developed and enhanced the **DX Reporting Platform**, integrated third-party channels, and contributed to Birdigo's core features.
- Built and mentored a team to deliver Birdigo's **REST APIs, web portal and cross-platform mobile app**.
- Engineered **.NET Core services** for data sync with Facebook, Google Ads, DV360 and Bing.
- Worked with stakeholders to turn business needs into robust technical solutions.

### Follow-ups

- [🏆 Biggest things you've shipped?](#shipped)
- [🧑‍💻 What do you do today?](#now)
- [🎓 Where did you study?](education)

## Biggest things you've shipped? {#shipped}

<!-- thinking: Ranking by impact | Putting the recent work first -->

A few I'm proud of, newest first:

1. ☸️ **Birdigo on our own Kubernetes clusters**: Hetzner Cloud plus a managed instance on Akamai India, geo redundancy and around **99% uptime**.
2. 📞 **VoIP calling** in Birdigo, on our own telephony provider.
3. 💬 **DeltaX One Messaging**: chats, threads, calls and more on web, desktop, iOS and Android.
4. 🎙️ **Chat and voice bot platform**, built in .NET, on OpenAI and Gemini Live.
5. ✨ **AI insights, actions and suggestions** in Birdigo, on open-source models running on RunPod.
6. 🐇 **RabbitMQ queues** so one failing service no longer cascades.
7. 📞 **Telephony latency fix**: critical services moved closer to the infrastructure in India.
8. 🔐 **Auth platform** on OAuth 2.0 and OpenID Connect, with SSO and JWT access control.
9. ⚡ **Webhook system** designed for high availability and low latency.
10. ☁️ **Birdigo Form Embed**, a CDN-backed, globally distributed lead form.
11. 💬 **RTM** (real-time messaging) across app and web.
12. 🚀 **Hybrid caching** for the LeadX API, around **17% lower latency**.
13. 📱 **Card Nudge** and **What's That Word?**, my own apps on Google Play.

### Follow-ups

- [☸️ Tell me about the infrastructure work](#infra)
- [⚡ Read about the caching work](blog#cache)
- [🧱 Tell me about the .NET work](work#dotnet)
- [📱 Show me my recent apps](projects)
