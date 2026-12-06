# SiteBuilder

A combined website builder wizard and social posting tool, designed for easy online presence management. This is a frontend application that connects to the [3pillars-backend](https://github.com/JBeggs/3pillars-backend) Django API.

## Features

### A) Website Builder Wizard
- Step-by-step onboarding flow
- Company profile setup (name, contact, address)
- Branding configuration (logo, colors, layout)
- Product management
- Shipping configuration (Courier Guy integration)
- Live store preview

### B) Social Posting Tool
- Compose once, share to multiple platforms
- Supported platforms:
  - **Direct share**: WhatsApp, Facebook, X (Twitter), LinkedIn
  - **Manual upload helper**: Instagram, YouTube (copy caption + download image)
- Image attachment support
- Content calendar for planning posts

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod
- **Dates**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Access to the 3pillars-backend API

### Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/JBeggs/website-builder.git
   cd website-builder
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env.local
   ```

4. Configure the API URL in `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=https://3pillars.pythonanywhere.com/api
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### QA capture script (optional)

With the dev server running on port 3000:

```bash
npm install -D playwright
npx playwright install chromium
node scripts/capture-and-test.mjs
```

This hits the production API smoke tests and saves desktop/mobile screenshots under `/opt/cursor/artifacts` when run in Cloud Agent.

### Building for Production

```bash
npm run build
npm start
```

## Deploying to Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/JBeggs/website-builder)

### Manual Deployment

1. Push your code to GitHub
2. Import the repository in [Vercel Dashboard](https://vercel.com/new)
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL`: Your backend API URL
4. Deploy!

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API endpoint | `https://3pillars.pythonanywhere.com/api` |
| `NEXT_PUBLIC_SITE_URL` | Your deployment URL (for OG images) | Auto-detected |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Login/signup pages
│   ├── (dashboard)/       # Authenticated pages
│   │   ├── dashboard/     # Main dashboard
│   │   ├── wizard/        # Website builder wizard
│   │   ├── composer/      # Social post composer
│   │   ├── calendar/      # Content calendar
│   │   ├── preview/       # Store preview
│   │   └── settings/      # Settings page
│   ├── layout.tsx
│   └── page.tsx           # Landing page
├── components/
│   ├── layout/            # Navigation, headers
│   └── ui/                # Reusable UI components
└── lib/
    ├── api.ts             # Backend API client
    ├── auth-context.tsx   # Auth state management
    ├── share.ts           # Social sharing utilities
    ├── types.ts           # TypeScript types
    └── utils.ts           # Utility functions
```

## Backend Integration

This app connects to the 3pillars-backend, which provides:

- **Authentication**: JWT via SimpleJWT
- **Multi-tenant**: Company context via `X-Company-Id` header
- **Models**: EcommerceCompany, Product, Category, Media
- **Integrations**: Yoco payments, Courier Guy shipping
- **Connectors**: linkedin_connector, meta_connector (for future auto-posting)

### API Endpoints Used

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/register/` | User registration (creates company) |
| `POST /api/auth/login/` | User login |
| `GET /api/v1/companies/me/` | Current company |
| `PATCH /api/v1/companies/{id}/` | Update company |
| `GET /api/v1/products/` | List products |
| `POST /api/v1/products/` | Create product |
| `GET /api/v1/categories/` | List categories |
| `POST /api/news/media/` | Upload media |

## Known Limitations & TODOs

### Backend Endpoints Needed

The following endpoints/models would enhance this app but are not yet in the backend:

1. **Social Posts Model** - For storing composed posts and their status
   ```python
   class SocialPost(models.Model):
       company = ForeignKey(EcommerceCompany)
       content = TextField()
       link = URLField(blank=True)
       media = ManyToManyField(Media)
       platforms = JSONField()  # ['whatsapp', 'facebook', ...]
       scheduled_for = DateTimeField(null=True)
       published_at = DateTimeField(null=True)
       status = CharField(choices=['draft', 'scheduled', 'published'])
   ```

2. **Company Branding Extended** - For layout preferences
   ```python
   # On EcommerceCompany:
   layout_preference = CharField(choices=['modern', 'classic', 'minimal', 'bold'])
   secondary_color = CharField(max_length=7)
   font_family = CharField(max_length=50)
   ```

3. **Automatic Publishing via Celery** - Use existing linkedin_connector and meta_connector
   ```python
   @shared_task
   def publish_scheduled_posts():
       # Check for posts due and publish via connectors
   ```

### Auth notes (production backend)

- **Register** expects `username`, `password_confirm`, and `company_email` (the app maps these from the signup form).
- Successful registration may return **no JWT** until email is verified; login then returns `403` with `code: email_not_verified`.
- New accounts may also be **`pending_approval`** depending on backend settings.

### Current Features (Working)
- ✅ User signup/login (signup succeeds against API; sign-in after email verification)
- ✅ Company profile management
- ✅ Logo upload
- ✅ Brand color selection
- ✅ Manual social sharing (share intents)
- ✅ Content calendar (local storage)
- ✅ Store preview

### Future Enhancements
- ⏳ Automatic social publishing via backend Celery tasks
- ⏳ Product management UI
- ⏳ Order management
- ⏳ Analytics dashboard
- ⏳ Custom domain support
- ⏳ Email marketing integration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Credits

Built for Jody Beggs / 3Pillars by the SiteBuilder team.
