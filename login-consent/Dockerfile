FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -o login-consent main.go

FROM alpine
WORKDIR /app
COPY --from=builder /app/login-consent .
EXPOSE 3000
CMD ["./login-consent"]