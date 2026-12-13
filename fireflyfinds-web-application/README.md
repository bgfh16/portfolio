# Firefly Finds

A glow-in-the-dark lost and found board for kids' camps. Finders post what they have found, owners search the board and submit a claim, and the finder decides on each claim using a private code. No accounts, no admin panel, and no child's name, face or contact details are ever shown.

**Module:** SWE6011 Agile Programming

**Student:** Daniel Agbonmeire Oyakhire

**Programme:** BEng (Hons) Software Engineering Top-Up, University of Greater Manchester

**Live deployment:** https://fireflyfinds-2533954.netlify.app/

**GitHub repository:** https://github.com/bgfh16/portfolio/tree/e3cf066616e23d9a27f231b5d070865ac1eadea2/fireflyfinds-web-application

## Note on the Supabase Free Plan

This project's database runs on the Supabase **free plan**. Free-plan projects are paused automatically after about a week without activity. If the live site loads but shows no data or an error, or if the app cannot connect when run locally, the database has probably been paused.

I need to re-enable it: from my Supabase dashboard I select the paused project and click **Resume project**, and it comes back as it was, with its data and configuration. If you run into this, please contact me at danieloyakhire14@gmail.com and I will restore it.

---

## Tech Stack

* **Frontend:** React (Vite), React Router
* **Backend / Database:** Supabase (PostgreSQL, Storage, database functions called with RPC). No Supabase Auth is used.
* **Hosting:** Netlify
* **Styling:** Plain CSS with a custom design system ("Midnight Meadow")
* **Fonts:** Fredoka (headings) and Nunito (body), from Google Fonts
* **Project management and testing:** Jira (Scrum) and Zephyr

---

## Project Structure

```
fireflyfinds/
├── public/
│   ├── _redirects              # Netlify routing fix for React Router
│   └── firefly-finds-logo.svg  # Logo and tab icon
├── src/
│   ├── components/             # Header, Footer, Fireflies
│   ├── lib/                    # Supabase client, shared category list
│   ├── pages/                  # Home, Board, ItemDetail, Post_Item, ClaimItem, ReviewClaims, ClaimStatus
│   ├── styles/                 # theme.css (Midnight Meadow design)
│   └── App.jsx                 # Routes and layout
└── package.json
```

---

## Core Features (Functional Requirements)

1. Post a found item with a name, description, category, location found and date found
2. Photo upload (images only, up to 5 MB), stored in Supabase Storage
3. A private finder code (FF- followed by 12 characters), shown once, with a Copy code button
4. A found items board with newest items first, where claimed items stay visible, dimmed and tagged "Claimed"
5. Search by keyword and filter by category (Clothing & Shoes, Toys & Stuffed Animals, Electronics, Water Bottles & Bags, Books & Stationery, Other)
6. An item detail page with a link to claim the item
7. Submit a claim describing a detail only the owner would know (up to 500 characters), which gives a claim reference
8. Review the claims on an item using the finder code
9. Approve or decline each claim (approving one automatically declines the other pending claims on that item)
10. Check a claim's status using its claim reference

Also included: a Home page, a phone-friendly layout with a menu, and drifting fireflies with an On/Off switch in the footer.

---

## Running Locally

1. Extract the project and run:

   ```
   npm install
   ```

2. Create a `.env.local` file in the project root with:

   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

3. Start the dev server:

   ```
   npm run dev
   ```

4. Visit `http://localhost:5173`

**Note:** The `.env.local` file is not included in this submission because it holds private keys. The Supabase database (tables, functions, policies and the photo storage bucket) is already configured on the live Supabase project, so running locally uses the same backend as the live deployment.

---

## Database

Built on Supabase (PostgreSQL). Key parts:

* `items` — found items (name, description, category, location found, date found, photo link, finder code, status)
* `claims` — claims on items (item, identifying detail, date submitted, status: pending, approved or declined)
* `item-photos` — the Storage bucket for item photos

The database functions are `post_item`, `submit_claim`, `get_claims_for_item`, `decide_claim` and `get_claim_status`.

---

## Access Design (No Accounts)

There are no user accounts, so every visitor is anonymous to Supabase. The design protects the data in three ways:

* Visitors cannot write to the `items` or `claims` tables directly, and cannot read the claims. All posting, claiming and reviewing goes through database functions that check the input first.
* The finder code is never returned to the browser after it is shown once. The app reads items using named columns only.
* Claims can only be reviewed or decided with the correct finder code, and a wrong code reveals nothing.

---

## Testing and Project Management

The project was managed in Jira as a Scrum project with 6 epics and 22 work items across two sprints. It was tested manually with 24 Zephyr test cases (8 in Sprint 1 and 16 in Sprint 2), and no bugs were found.

---

## Known Limitations / Future Enhancements

* No rate limiting on the free Supabase plan, so codes could in theory be guessed, and anyone can submit many claims
* A claim decision is final, with no undo
* Search and filter run in the browser, which suits a camp's worth of items but would need server-side search at scale
* A failed post can leave an unused photo in storage
* Photo upload from a real phone's camera was not tested on the live site
* The empty-board message and the hover glow were not tested separately
* No email notifications, user accounts or admin panel, by design
