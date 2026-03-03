# ⏰ zoho-crm-stale-deal-alert

> **Zoho CRM Deluge Script** — Daily scheduled function that detects deals with no activity and emails a stale deals report to managers.

![Zoho CRM](https://img.shields.io/badge/Zoho%20CRM-Scheduled%20Function-4f46e5?style=flat-square)
![Trigger](https://img.shields.io/badge/Trigger-Daily%20Schedule-dc2626?style=flat-square)

## ❓ Problem This Solves
Deals sit in the pipeline with no activity for weeks. Silent revenue leakage. No one notices until it's too late.

## ✅ What It Does
Runs daily and:
1. Scans all open (non-closed) Deals
2. Flags any deal with no activity for 7+ days (configurable)
3. Emails a formatted HTML report to the manager

## ⚙️ Setup
1. Go to **Setup → Automation → Schedules → New Schedule**
2. Frequency: **Daily** (e.g., 8:00 AM)
3. Function: `alertStaleDeal`
4. No arguments needed

## 🔧 Configuration
```deluge
staleDaysThreshold = 7;  // Change to your preferred number
managerEmail = "manager@yourcompany.com";
```

## 👨‍💻 Author
**Rafiullah Nikzad** | Senior Zoho Developer @ CloudZ Technologies  
🌐 [rafiullahnikzad.netlify.app](https://rafiullahnikzad.netlify.app)
