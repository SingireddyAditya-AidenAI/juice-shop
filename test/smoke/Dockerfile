FROM alpine:3.19

# Install curl without caching package index to keep image small
RUN apk add --no-cache curl

COPY smoke-test.sh smoke-test.sh

# Create a non-root user and make the script executable by that user
RUN addgroup -S app && adduser -S -G app app && chown app:app smoke-test.sh
USER app

# Healthcheck to verify the application endpoint is reachable from this container
# Use CMD-SHELL so we can use shell operators; curl is available in the image
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD-SHELL curl -f http://app:3000/ || exit 1

CMD ["sh", "smoke-test.sh", "http://app:3000"]
