---
title: What I do
icon: fa-solid fa-code
---

# What I do

**.NET** for the backend, **Flutter** for the apps, **Vue** and **Electron** for web and desktop, and **Kubernetes** underneath it all. Pick a corner 👇

### Follow-ups

- [🧱 The .NET side](#dotnet)
- [📱 The Flutter side](#flutter)
- [☸️ The platform and infra side](#platform)
- [🤖 AI and LLMs](#ai)

## The .NET side {#dotnet}

<!-- thinking: Reading work/README.md | Collecting highlights -->

Crafting digital masterpieces in the .NET realm. The backend is **.NET heavy**, and the whole stack runs on **.NET 10**.

- 🎙️ Lead the development of the **chat and voice bot platform**, which is built in .NET
- 💬 The backend of **DeltaX One Messaging** is .NET too
- 📞 Added **VoIP calling** to Birdigo, on our own telephony provider
- 🔐 Designed an **OAuth 2.0** and **OpenID Connect** based auth system for Birdigo: SSO, JWT-based access control, and smooth integration with external identity providers.
- ⚡ Designed a **highly available, low-latency webhook system** (because we don't leave events behind), with geo redundancy.
- ☁️ Engineered the **Birdigo Form Embed**, a globally distributed lead collection form powered by a CDN.
- 💬 Brought conversations to life with **RTM** across Birdigo's app and web portal, using a **SignalR** server.
- 🚀 Cut LeadX API response times by around **17%** with **hybrid caching** (in-memory plus Redis).
- 🐇 Moved background operations to **RabbitMQ** queues, so a temporary database or service failure doesn't interrupt the whole application.
- 🔍 Built reusable .NET packages so logging is consistent across services.
- 🏢 Designed for **multi-tenancy**, in both Birdigo and DeltaX One Messaging.

Every project reflects my passion for scalable, high-performance architectures, and I'm always looking for ways to improve them.

### Follow-ups

- [🔐 Tell me more about the auth system](#auth)
- [💬 How do conversations and calling work?](#conversations)
- [🛠️ What does your stack look like?](experience#stack)
- [✍️ Show me the writing](blog)

## Tell me more about the auth system {#auth}

<!-- thinking: Recalling the design | Summarising the moving parts -->

For Birdigo I designed an authentication and authorization system built on **OAuth 2.0** and **OpenID Connect**.

- **SSO** across the app and web portal
- **JWT-based** access control
- Integration with **external identity providers**

### Follow-ups

- [🧰 What else did you build?](#dotnet)
- [🧭 Where does this sit in your career?](experience#now)

## How do conversations and calling work? {#conversations}

<!-- thinking: Reading experience/README.md | Separating Birdigo from DeltaX One -->

In **Birdigo**, a CRM platform, conversations go both ways. Agents reach customers from Birdigo, and customers can reach a brand on its own pages, with the conversation landing in Birdigo for agents to pick up.

- 📲 Conversation channels: **WhatsApp**, **Instagram**, **Facebook Messenger** and **email**
- ⚡ Real-time chat through a **SignalR** server
- 📞 **Calling** over **PSTN** or **VoIP**. VoIP is new and runs on our own telephony provider (the kind of service Exotel offers)

**DeltaX One Messaging** is a separate product: a business messaging app with one-to-one and group chats, threads, mentions, Do Not Disturb, media sharing, and voice and video calls on the same telephony provider.

### Follow-ups

- [📇 What is Birdigo?](experience#birdigo)
- [💬 What is DeltaX One Messaging?](experience#messaging)
- [☸️ The platform and infra side](#platform)

## The Flutter side {#flutter}

<!-- thinking: Reading work/README.md | Checking which apps use Flutter -->

As the lead of a talented team of Flutter developers, I guide the creation of mobile and cross-platform apps.

- 📱 **Birdigo**: the iOS and Android apps are built with Flutter
- 💬 **DeltaX One Messaging**: the native apps are built with Flutter too
- 🌱 **My own apps**: Card Nudge and What's That Word? are on Google Play

Our Flutter expertise lets us turn complex ideas into user-friendly interfaces. We approach challenges with a sense of humor, turning obstacles into opportunities for innovation.

### Follow-ups

- [📱 Show me my recent apps](projects)
- [🌐 And the web and desktop side?](#web)
- [🧱 The .NET side](#dotnet)
- [🧠 How do you approach engineering?](#approach)

## And the web and desktop side? {#web}

<!-- thinking: Reading experience/README.md | Splitting by product -->

- 🌐 **Birdigo web portal**: built with **Vue**
- 💬 **DeltaX One Messaging on the web**: also **Vue**, hosted on Kubernetes
- 🖥️ **DeltaX One on Windows and Mac**: **Electron**

The mobile and native apps are Flutter, and everything talks to a .NET backend.

### Follow-ups

- [📱 The Flutter side](#flutter)
- [🛠️ What does your stack look like?](experience#stack)

## The platform and infra side {#platform}

<!-- thinking: Reading experience/README.md | Keeping the outcomes, not the tool lists -->

Birdigo is completely hosted on **Kubernetes**, and a lot of my recent work is about making it reliable and fast.

- ☸️ **Two clusters**: our own on **Hetzner Cloud** and a managed Kubernetes instance on **Akamai India**, plus some critical workloads on **Azure**, with around **99% uptime**
- 🌍 **Geo redundancy** for critical services like webhooks and the form embed
- 🧰 **Jenkins** deployment pipelines and containerised applications
- 🐇 **RabbitMQ** on Kubernetes, with clustering so there is no single broker to depend on
- 🐉 **Redis to DragonflyDB**, for better high availability with minimal code changes
- 🔍 **Elasticsearch and Kibana** for centralised logs
- 📞 **Telephony latency**: moved critical telephony services closer to the infrastructure in India, which improved response times

### Follow-ups

- [☸️ Tell me about the infrastructure work](experience#infra)
- [🤖 AI and LLMs](#ai)
- [🧠 How do you approach engineering?](#approach)

## AI and LLMs {#ai}

<!-- thinking: Reading experience/README.md | Separating chat, voice and insights -->

- 🛠️ **Bot platform**: I lead the development of our chat and voice bot platform, built in **.NET**. It is about making bots easier to build and deploy, improving response quality and keeping AI costs under control
- 💬 **Conversational bots**: **OpenAI** models power our chat bots
- 🎙️ **Voice bots**: **Gemini Live** models run our voice bot platform, including triage agents
- 📇 **Birdigo insights, actions and suggestions**: handled by open-source models that we run ourselves with **vLLM** on **RunPod**

### Follow-ups

- [🤖 More on the AI work](experience#ai)
- [📞 How do conversations and calling work?](#conversations)
- [☸️ The platform and infra side](#platform)

## How do you approach engineering? {#approach}

<!-- thinking: Distilling principles -->

- 🧱 **Clean architecture** over clever shortcuts
- 🧪 **Test-driven development** where it counts
- ⚡ **Performance as a feature**: CDNs, caching, low-latency design
- 🛡️ **Reliability by design**: queues, redundancy and clusters, so one failure doesn't take everything down
- 🏢 **Multi-tenant** thinking from day one
- 🐞 **Bugs are lessons**: they don't intimidate us, they become chances to learn, laugh and level up

### Follow-ups

- [🏆 Show me results](experience#shipped)
- [📖 Read the blog](blog)
