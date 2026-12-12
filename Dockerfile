FROM node:22-bookworm-slim
WORKDIR /app
ENV CRM_DB=/app/storage/crm.db PORT=3000 NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci --include=dev
COPY . .
ENV NODE_ENV=production
RUN npm run build
VOLUME /app/storage
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm","run","start:prod"]
