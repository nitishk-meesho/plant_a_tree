FROM node:24-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=4000
EXPOSE 4000

# Does NOT auto-seed on boot — the cohort seed is a full reset (see seed.js),
# which would wipe live demo progress on every container restart. Run
# `npm run seed` once by hand after the first deploy (see deploy notes).
CMD ["npm", "start"]
