# Vercel Deployment Guide for Chitrakal

This guide will help you deploy your Chitrakal project to Vercel.

## Project Structure

- **Admin/** - React + Vite frontend (deploy to Vercel)
- **backend/** - Express.js API server (can deploy to Vercel or use Railway/Render)
- **frontend/** - Expo/React Native mobile app (not deployed to Vercel)

## Prerequisites

1. A Vercel account (sign up at [vercel.com](https://vercel.com))
2. GitHub account (your code is already on GitHub)
3. PostgreSQL database (for backend - use Supabase, Neon, or Railway)

## Deployment Options

### Option 1: Deploy Admin Frontend Only (Recommended for Start)

This is the simplest approach - deploy just the Admin dashboard to Vercel.

#### Steps:

1. **Install Vercel CLI** (optional, you can also use the web interface):
   ```bash
   npm i -g vercel
   ```

2. **Deploy Admin Frontend**:
   ```bash
   cd Admin
   vercel
   ```
   
   Or use the Vercel web interface:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository: `Iamalive23802/Chitrakala`
   - **IMPORTANT**: Set **Root Directory** to `Admin` (in Project Settings → General)
   - Framework Preset: **Other** (or leave blank, don't select Vite)
   - Build Command: `npm run build` (should auto-detect from vercel.json)
   - Output Directory: `dist` (should auto-detect from vercel.json)
   - Install Command: `npm ci` (should auto-detect from vercel.json)
   - Configure environment variables (see below)
   - Click **Deploy**
   
   **Troubleshooting**: If you get "vite: command not found" error:
   - Make sure Root Directory is set to `Admin` in project settings
   - Make sure Framework Preset is set to "Other" (not "Vite")
   - The vercel.json file should handle the build configuration

3. **Set Environment Variables** in Vercel Dashboard:
   - Go to your project settings → Environment Variables
   - Add: `VITE_API_URL` = `https://your-backend-url.vercel.app/api` (or your backend URL)

### Option 2: Deploy Both Admin Frontend and Backend to Vercel

#### Backend Deployment:

1. **Deploy Backend**:
   ```bash
   cd backend
   vercel
   ```
   
   Or via web interface:
   - Create a new Vercel project
   - Set **Root Directory** to `backend`
   - Deploy

2. **Set Backend Environment Variables**:
   - `DB_HOST` - Your PostgreSQL host
   - `DB_PORT` - PostgreSQL port (usually 5432)
   - `DB_NAME` - Database name
   - `DB_USER` - Database user
   - `DB_PASSWORD` - Database password
   - `NODE_ENV` - Set to `production`

3. **Update Admin Frontend Environment Variable**:
   - Update `VITE_API_URL` to point to your backend Vercel URL
   - Format: `https://your-backend-project.vercel.app/api`

### Option 3: Deploy Admin to Vercel, Backend to Railway/Render (Recommended)

For better performance and file upload handling:

1. **Deploy Admin Frontend to Vercel** (as in Option 1)

2. **Deploy Backend to Railway or Render**:
   - **Railway**: [railway.app](https://railway.app)
     - Connect your GitHub repo
     - Select `backend` folder
     - Add environment variables
     - Deploy
   
   - **Render**: [render.com](https://render.com)
     - Create a new Web Service
     - Connect GitHub repo
     - Set root directory to `backend`
     - Build command: `npm install`
     - Start command: `npm start`
     - Add environment variables

3. **Update Admin Environment Variable**:
   - Set `VITE_API_URL` to your Railway/Render backend URL

## Environment Variables Setup

### Admin Frontend (Vercel)
- `VITE_API_URL` - Backend API URL (e.g., `https://your-backend.railway.app/api`)

### Backend (Vercel/Railway/Render)
- `DB_HOST` - PostgreSQL host
- `DB_PORT` - PostgreSQL port (default: 5432)
- `DB_NAME` - Database name
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `NODE_ENV` - `production`
- `PORT` - Port (usually auto-set by hosting platform)

## Important Notes

### File Uploads
- Vercel serverless functions have limitations for file uploads
- Consider using cloud storage (AWS S3, Cloudinary, etc.) for production
- The current multer setup works but files are stored in `/tmp` on Vercel (ephemeral)

### Database
- Use a managed PostgreSQL service:
  - [Supabase](https://supabase.com) (free tier available)
  - [Neon](https://neon.tech) (free tier available)
  - [Railway](https://railway.app) (has PostgreSQL)
  - [Render](https://render.com) (has PostgreSQL)

### CORS
- Make sure your backend CORS settings allow requests from your Vercel frontend domain
- Update `cors()` configuration in `backend/server.js` if needed

## Quick Deploy Commands

### Admin Frontend:
```bash
cd Admin
vercel --prod
```

### Backend:
```bash
cd backend
vercel --prod
```

## Troubleshooting

1. **Build fails**: Check Node.js version in Vercel settings (should be 18+)
2. **API calls fail**: Verify `VITE_API_URL` is set correctly
3. **Database connection fails**: Check environment variables are set correctly
4. **File uploads fail**: Consider using cloud storage instead of local filesystem

## Post-Deployment

1. Test all API endpoints
2. Verify file uploads work (or migrate to cloud storage)
3. Set up custom domain (optional)
4. Enable Vercel Analytics (optional)

## Next Steps

- Set up CI/CD (automatic deployments on git push)
- Configure custom domains
- Set up monitoring and error tracking
- Migrate file uploads to cloud storage (S3, Cloudinary)

