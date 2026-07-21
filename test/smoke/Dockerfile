FROM alpine:3.18

RUN apk add --no-cache curl && \
    addgroup -S smoke && adduser -S smoke -G smoke

COPY smoke-test.sh smoke-test.sh
RUN chown smoke:smoke smoke-test.sh && chmod +x smoke-test.sh

USER smoke

HEALTHCHECK --interval=30s --timeout=5s CMD curl -f http://localhost:3000/ || exit 1

CMD ["sh", "smoke-test.sh", "http://app:3000"]