# Product Requirements Document (PRD) – Family Dress Coordination Web App

**Version:** 1.1  
**Environment:** Desktop Web App (responsive degradation on mobile)  
**Locale:** Hebrew UI, RTL layout

---

## 1. Overview
The app aims to solve the logistical and aesthetic challenge of extended family members who wish to coordinate and wear identical dresses for a family event (such as a wedding). The system replaces cluttered, fast-moving WhatsApp groups, providing a dedicated and organized desktop workspace. It allows users to upload dress proposals, view transparent ratings, write reviews, and reach a collective decision quickly and harmoniously.

## 2. Product Goals
* **Centralize Information:** Consolidate all dress proposals, ratings, and comments into a single, highly accessible location.
* **Full Transparency:** Enable every participant to see exactly who voted, what score they gave, and their reasoning, minimizing misunderstandings.
* **Desktop-Optimized UX:** Maximize horizontal screen real estate to facilitate side-by-side multitasking without requiring users to jump between multiple pages.

---

## 3. Functional Requirements

### A. User Management & Authentication
* The system will support two onboarding and login tracks:
    * Quick authentication via a **Google** account.
    * Classic registration using an email address, full name, and password.
* **Password reset** via Firebase "forgot password" email link.
* Active sessions will be maintained to prevent users from having to log in repeatedly upon every visit.

### B. Group & Event Management
* **Group Creation:** Any user can establish a new group, assign it a name (e.g., "חתונת שירה"), and define the event type.
* **Event types:** `wedding` (חתונה), `bar_mitzvah` (בר/בת מצווה), `other` (אחר).
* **Multi-Group Support:** The architecture must support a single user being a member or administrator of multiple independent groups simultaneously.
* **Roles:** Each member has `admin` or `member` role. Only **admins** can send invitations. All members can upload dresses, rate, comment, and react.
* **Invitation Mechanism:**
    * The group administrator inputs email addresses (with support for bulk copy-pasting a list).
    * The system automatically generates and dispatches an invitation email containing a secure, tokenized joining link.
    * Clicking the link → register/login if needed → **automatic token redemption** adds the user to the group.
    * Tokens are single-use and expire after **7 days**.

### C. Main Dashboard & Content Management (Dresses)
* **The "Top 5" Display:** The primary dashboard view showcases the top 5 dresses based on the **highest simple average** star score, sorted in descending order.
* **Bulk Uploading:** Support for uploading multiple dress images concurrently (JPEG, PNG, WebP; max 5MB each).
* **Drag & Drop:** Users can drag image files directly from their desktop file manager into a designated drop-zone.
* **Client-side compression** to ~1200px width before upload.
* **Optional description** field on each dress (card and detail drawer).
* **Deletion:** Dress uploader or group admin may delete a dress.

### D. Rating, Reviews & Quick Reactions
* **Score Calculation:** Simple average of all star ratings (1–5). Voter count displayed alongside.
* **Rating policy:** One rating per user per dress; **updatable** (upsert).
* **Voting Transparency:** Nominal list of all group members with their star rating; members who have not voted are explicitly marked.
* **Review Feed:** Text feedback per dress. User's star rating pinned next to their name. **Rating required before posting a review.**
* **Quick Reactions:** Hover menu with 👍, ❤️, 😮, and **"קניתי"** (`bought_it` reaction type). Aggregated counters; one reaction per type per user (toggle).

---

## 4. UI/UX Specification (Desktop First, Hebrew RTL)

* **Language:** Hebrew UI, `dir="rtl"`, Hebrew-supporting fonts (Heebo).
* **Responsive degradation:** Basic readability on mobile; desktop is primary target.

The interface utilizes a permanent **Split Screen** layout:

1. **Right Sidebar (Navigation Panel):** Switch between active groups, "New Group" CTA, profile, logout.
2. **Main Content Area (Center Panel):** Top 5 dress cards, drag-and-drop upload, additional dresses below.
3. **Detail Panel (Left Drawer):** On dress selection:
    * Enlarged image (double-click → fullscreen lightbox).
    * Star rating input and transparency breakdown.
    * Chronological review feed with reactions; fixed input at bottom.

---

## 5. Logical Data Model

| Collection | Key | Fields |
|------------|-----|--------|
| `users` | uid | name, email, authMethod |
| `groups` | auto | groupName, eventType, createdBy, createdAt |
| `groups/{id}/members` | uid | role (admin/member), joinedAt |
| `groups/{id}/dresses` | auto | imageUrl, description, uploadedBy, averageScore, voterCount, createdAt |
| `groups/{id}/dresses/{id}/ratings` | uid | stars (1–5) |
| `groups/{id}/dresses/{id}/comments` | auto | text, userId, userName, userStars, createdAt |
| `groups/{id}/dresses/{id}/comments/{id}/reactions` | uid_emojiType | emojiType, userId |
| `invitations` | token | groupId, email, expiresAt, used |

---

## 6. Non-Functional Requirements
* **Zero-Installation:** Runs in standard browsers.
* **Image Optimization:** Client-side compression + lazy-loading on cards.
* **Security:** Invitation tokens single-use, 7-day expiry. Firestore/Storage rules enforce group membership.

## 7. Technology Stack (Implemented)
* **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS
* **Backend:** Next.js API Routes + Firebase Admin SDK (invitations)
* **Database & Auth:** Firebase Firestore & Firebase Auth (Google OAuth + email/password)
* **Storage:** Firebase Cloud Storage
* **Email:** SendGrid API (invitation links)
