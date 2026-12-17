This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Image uploads (ImgBB)

`POST /api/upload` (Node.js runtime) forwards images to ImgBB. The API key is read from `process.env.IMGBB_API_KEY`.

- Set `IMGBB_API_KEY` in Vercel → Project → Settings → Environment Variables for **Production, Preview and Development**, then **redeploy** — changing an env var requires a redeploy to take effect.
- Without the key the route returns `500 { success: false, error: "IMGBB_API_KEY is not set..." }`.
- Accepts `multipart/form-data` (field `file` or `image`, JPG/PNG/WEBP/GIF up to 32 MB) and JSON `{ "base64": "data:image/...;base64,..." }`.
- Debug logs: server `[upload] …`, client `[upload-client] …`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
