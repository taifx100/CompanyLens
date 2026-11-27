<div align="center">

# CompanyLens

### See Beyond the Numbers.

**Business Intelligence · Corporate Analytics · Data-Driven Decisions**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Arabic RTL](https://img.shields.io/badge/Interface-Arabic_RTL-004AC6?style=for-the-badge)

*From raw business data to meaningful insights.*

[Overview](#overview) · [Features](#features) · [Technology Stack](#technology-stack) · [Getting Started](#getting-started)

</div>

---

## Overview

**CompanyLens** is a web-based Business Intelligence platform designed to transform organizational data into meaningful, accessible, and actionable insights.

The platform brings corporate information, workforce analytics, performance indicators, and interactive data exploration into a unified workspace, empowering organizations to better understand their data and make informed decisions.

With a modern Arabic-first interface, interactive analytical tools, and cloud database integration, CompanyLens bridges the gap between data management and business intelligence.

---

## Features

| Module | Description |
| :--- | :--- |
| Executive Dashboard | A centralized overview of organizational performance and key indicators. |
| Employees | Workforce information management and employee data exploration. |
| Insights | Analytical insights that help identify patterns and understand business performance. |
| Data Management | Centralized management of organizational data across the platform. |
| Ask Data | An interactive question-based interface for exploring business information through a dedicated data engine. |

### User Experience

- Modern and professional user interface.
- Arabic-first design with full RTL layout.
- Responsive layouts and consistent visual components.
- Interactive data exploration.
- Centralized navigation across all modules.
- Cloud database integration.
- Cairo and Inter typography.

---

## Technology Stack

| Technology | Purpose |
| :--- | :--- |
| HTML5 | Application structure |
| CSS | Visual styling and interface customization |
| Tailwind CSS | Responsive layouts and UI components |
| JavaScript | Application logic and data processing |
| Firebase SDK | Cloud service integration |
| Cloud Firestore | Cloud-based data storage |
| Firebase Hosting | Web application deployment |
| Google Fonts | Arabic and Latin typography |
| Material Symbols | Interface icons |

---

## Application Architecture

```mermaid
flowchart TD
    A[User] --> B[CompanyLens Interface]
    B --> C[Application Logic]
    C --> D[Executive Dashboard]
    C --> E[Employee Management]
    C --> F[Business Insights]
    C --> G[Data Management]
    C --> H[Ask Data Engine]
    D --> I[Data Store]
    E --> I
    F --> I
    G --> I
    H --> I
    I --> J[Cloud Firestore]
```

---

## Project Structure

```text
CompanyLens/
│
├── index.html
│
├── js/
│   ├── app.js
│   ├── data.js
│   ├── store.js
│   ├── ask-data-engine.js
│   └── firebase-config.js
│
├── dashboard/
├── employees/
├── insights/
├── data_management/
├── ask_data/
├── corporate_clarity/
│
├── firebase.json
├── firestore.rules
├── .firebaserc
│
└── README.md
```

---

## Project Objectives

CompanyLens aims to:

- Transform raw organizational data into meaningful business insights.
- Simplify access to corporate information.
- Support data-driven decision-making.
- Improve workforce analysis and reporting.
- Provide a unified environment for business intelligence.
- Make data exploration more accessible through an interactive interface.
- Integrate modern web technologies with cloud-based data management.

---

## Getting Started

### Prerequisites

- A modern web browser.
- Git.
- Python 3 for running a local server.
- A Firebase project for independent database configuration.

### 1. Clone the Repository

```bash
git clone https://github.com/taifx100/CompanyLens.git
```

### 2. Navigate to the Project Directory

```bash
cd CompanyLens
```

### 3. Configure Firebase

To connect the application to your own Firebase environment:

1. Create a project in the Firebase Console.
2. Register a web application.
3. Enable Cloud Firestore.
4. Update the Firebase configuration in:

```text
js/firebase-config.js
```

5. Review the Firestore security rules before using real organizational data.

### 4. Run the Application

Start a local HTTP server:

```bash
python -m http.server 8000
```

Open the following URL in your browser:

```text
http://localhost:8000
```

An internet connection is required for Firebase services and CDN-hosted dependencies.

---

## Firebase Deployment

The project includes Firebase Hosting configuration.

To deploy the application to your own Firebase project, install the Firebase CLI:

```bash
npm install -g firebase-tools
```

Authenticate your Firebase account:

```bash
firebase login
```

Select your Firebase project:

```bash
firebase use YOUR_PROJECT_ID
```

Deploy the application:

```bash
firebase deploy --only hosting
```

---

## Future Enhancements

- Advanced business intelligence dashboards.
- Role-based access control.
- Customizable analytical reports.
- Advanced workforce analytics.
- Additional data visualization capabilities.
- Data import and export functionality.
- Predictive analytics and machine learning integration.
- Enhanced natural language data exploration.

---

## Developer

<div align="center">

### Taif Abdullah Alharbi

**Information Technology Student**

*Passionate about Data Analytics, Business Intelligence,
Databases, and Software Development.*

![Data Analytics](https://img.shields.io/badge/Data_Analytics-2563EB?style=flat-square)
![Business Intelligence](https://img.shields.io/badge/Business_Intelligence-7C3AED?style=flat-square)
![SQL](https://img.shields.io/badge/SQL-0891B2?style=flat-square)
![Software Development](https://img.shields.io/badge/Software_Development-334155?style=flat-square)

[![GitHub](https://img.shields.io/badge/GitHub-taifx100-181717?style=for-the-badge&logo=github)](https://github.com/taifx100)

</div>

---

<div align="center">

## CompanyLens

**Clarity in Data. Confidence in Decisions.**

*Because every number tells a story.*

If you find this project interesting, consider giving it a ⭐.

**Designed & Developed by Taif Abdullah Alharbi**

</div>
