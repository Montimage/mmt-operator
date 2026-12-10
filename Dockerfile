FROM node:22.24.0-alpine3.25@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498 AS dependencies

WORKDIR /opt/mmt/operator

COPY www/package.json www/package-lock.json ./
COPY www/vendor ./vendor

RUN npm ci --omit=dev --ignore-scripts \
      && npm cache clean --force


FROM node:22.24.0-alpine3.25@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498

LABEL maintainer="Montimage <contact@montimage.com>"

WORKDIR /opt/mmt/operator

COPY www/ ./
COPY --from=dependencies /opt/mmt/operator/node_modules ./node_modules

RUN mkdir -p /opt/mmt/log/operator \
      && mkdir -p /opt/mmt/operator/upload \
      && chmod +x bin/www bin/build \
      && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

EXPOSE 8080

ENTRYPOINT ["/opt/mmt/operator/bin/www"]
