---
title: Experience
icon: fa-solid fa-laptop
---

# Experience

I've spent my whole career at **DeltaX**, growing from Product Engineer to Senior Software Engineer / Technical Lead. I lead **Birdigo**, a CRM, and I am the product manager for **DeltaX One Messaging**.

Where would you like to start?

### Follow-ups

- [What do you do today?](#now)
- [Which products do you lead?](#products)
- [How did it start?](#begin)
- [Biggest things you've shipped?](#shipped)

## What do you do today? {#now}

<!-- thinking: Reading experience/README.md | Finding the current role -->

**Senior Software Engineer / Technical Lead** · DeltaX · 2022 to present

I lead a team of .NET and Flutter developers to design and deliver scalable, high-performance applications for Birdigo. Lately my work spans infrastructure, reliability, messaging and AI. Key contributions:

- Designed a secure **OAuth 2.0** and **OpenID Connect** authentication and authorization app, enabling seamless SSO and token-based access control.
- Engineered a **highly available webhook system** so no events are left behind.
- Developed the **Birdigo Form Embed**, a globally distributed lead collection form powered by a CDN for lightning-fast performance.
- Implemented **Real-Time Messaging (RTM)** across Birdigo's app and web portal, improving engagement and communication.

### Follow-ups

- [Which products do you lead?](#products)
- [Tell me about the infrastructure work](#infra)
- [What AI and LLM work have you done?](#ai)
- [Tell me about the auth system](work#auth)

## Which products do you lead? {#products}

<!-- thinking: Reading experience/README.md | Listing the products I own -->

Two products, two different hats:

- **[Birdigo](https://birdigo.com)**: a CRM. I lead it, from the architecture and infrastructure to the team that builds it.
- **[DeltaX One Messaging](https://messaging.deltax.one)**: a messaging application available on **Web, Desktop, Mac, iOS and Android**. I am its product manager.

### Follow-ups

- [Tell me about the messaging apps](#apps)
- [Tell me about the infrastructure work](#infra)
- [What do you do today?](#now)

## Tell me about the infrastructure work {#infra}

<!-- thinking: Reading experience/README.md | Grouping by theme | Keeping the outcomes, not the tool lists -->

A lot of my recent work is about making Birdigo reliable and fast.

- **Kubernetes migration**: moved Birdigo's services to Kubernetes. Containerised the applications, set up Jenkins deployment pipelines, and built control-plane and worker nodes for high availability.
- **Fewer failures spreading**: found places where services depended too heavily on each other, and moved background operations to **RabbitMQ** queues so a temporary database or service failure no longer takes down the whole application.
- **RabbitMQ on Kubernetes**: set it up and worked on clustering, to improve message-processing availability and avoid relying on a single broker.
- **Redis to DragonflyDB**: evaluated alternatives to Redis for better high availability, tested DragonflyDB, and started migrating existing applications with minimal code changes.
- **Centralised logging**: set up Elasticsearch and Kibana to bring logs from every service into one place, plus reusable .NET packages so logging is consistent and easier to investigate.
- **Telephony performance**: spotted network delays between services hosted in Germany and telephony infrastructure in India. Moving the critical telephony services closer to the Indian infrastructure improved response times and the customer experience.

### Follow-ups

- [What AI and LLM work have you done?](#ai)
- [Tell me about the messaging apps](#apps)
- [Biggest things you've shipped?](#shipped)

## What AI and LLM work have you done? {#ai}

<!-- thinking: Reading experience/README.md | Separating experiments from shipped work -->

- **Chat and voice bots**: working on making them easier to build and deploy. I have explored **Gemini Live** for real-time voice conversations, including triage agents and ways to improve response quality while keeping AI costs under control.
- **Running models**: experimented with language models using **Ollama** and **vLLM** on GPU infrastructure.
- **Caching for conversations**: designed a caching approach on **DragonflyDB** for a .NET conversation engine, to reduce repeated AI requests and avoid reprocessing the whole conversation history every time.

### Follow-ups

- [Tell me about the infrastructure work](#infra)
- [Which products do you lead?](#products)
- [Read the blog](blog)

## Tell me about the messaging apps {#apps}

<!-- thinking: Reading experience/README.md | Checking the feature list -->

I work on Birdigo's **Flutter** mobile app and its business messaging features:

- One-to-one and group chats
- Mentions and reactions
- File sharing
- Notifications and real-time presence

As product manager of **[DeltaX One Messaging](https://messaging.deltax.one)**, I look after the same kind of experience across Web, Desktop, Mac, iOS and Android.

### Follow-ups

- [Which products do you lead?](#products)
- [What's your Flutter experience?](work#flutter)
- [What AI and LLM work have you done?](#ai)

## How did it start? {#begin}

<!-- thinking: Rewinding to 2018 -->

**Product Engineer** · DeltaX · 2018 🎓 to 2022

Joined straight out of university and got to build a lot:

- Developed and enhanced the **DX Reporting Platform**, integrated third-party channels, and contributed to Birdigo's core features.
- Built and mentored a team to deliver Birdigo's **REST APIs, web portal and cross-platform mobile app**.
- Engineered **.NET Core services** for data sync with Facebook, Google Ads, DV360 and Bing.
- Worked with stakeholders to turn business needs into robust technical solutions.

### Follow-ups

- [Which clients did you build for?](#clients)
- [What do you do today?](#now)
- [Where did you study?](education)

## Biggest things you've shipped? {#shipped}

<!-- thinking: Ranking by impact | Trimming to the highlights -->

A few I'm proud of:

1. **Auth platform** on OAuth 2.0 and OpenID Connect, with SSO and JWT access control.
2. **Webhook system** designed for high availability and low latency.
3. **Birdigo Form Embed**, a CDN-backed, globally distributed lead form.
4. **RTM** (real-time messaging) across app and web.
5. **Hybrid caching** for the LeadX API, around **17% lower latency**.
6. **Kubernetes migration** of Birdigo's services, with RabbitMQ queues so one failure no longer cascades.
7. **Telephony latency fix**: critical services moved closer to the infrastructure in India.

### Follow-ups

- [Read about the caching work](blog#cache)
- [Tell me about the infrastructure work](#infra)
- [Tell me about the .NET work](work#dotnet)

## Which clients did you build for? {#clients}

<!-- thinking: Checking project history -->

On Birdigo, my team delivered the REST APIs, web portal and mobile app for clients including **Nokia**, **HP India**, **Vivo** and **L'Oréal**.

### Follow-ups

- [What do you do today?](#now)
- [What's your Flutter experience?](work#flutter)
