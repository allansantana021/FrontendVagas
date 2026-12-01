# O Jenkins compila antes (npm run build -- --base=/vagas/) e esta imagem só serve a pasta dist.
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

# Os arquivos ficam em /vagas/ porque o site é publicado em http://.../vagas/
COPY dist/ /usr/share/nginx/html/vagas/

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
