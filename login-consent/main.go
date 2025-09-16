package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	client "github.com/ory/hydra-client-go/v2"
)

func main() {
	adminURL := os.Getenv("HYDRA_ADMIN_URL")
	if adminURL == "" {
		adminURL = "http://localhost:4445"
	}
	fmt.Println("Using Hydra Admin URL:", adminURL)

	cfg := client.NewConfiguration()
	cfg.Servers = []client.ServerConfiguration{{URL: adminURL}}
	hydraAdmin := client.NewAPIClient(cfg)

	clientID := "example_client"
	redirectURI := "http://localhost:3001/callback"

	oauthClient := client.NewOAuth2Client()
	oauthClient.SetClientId(clientID)
	oauthClient.SetClientName("Example Client")
	oauthClient.SetRedirectUris([]string{redirectURI})
	oauthClient.SetGrantTypes([]string{"implicit"})
	oauthClient.SetResponseTypes([]string{"token"})
	oauthClient.SetScope("openid offline profile")

	// Retry until Hydra is ready
	for i := 0; i < 5; i++ {
		_, r, err := hydraAdmin.OAuth2API.CreateOAuth2Client(context.Background()).
			OAuth2Client(*oauthClient).Execute()
		if err != nil {
			if r != nil && r.StatusCode == http.StatusConflict {
				fmt.Println("Client already exists.")
				break
			}
			fmt.Println("Retrying client creation...")
			time.Sleep(2 * time.Second)
		} else {
			fmt.Println("Client registered:", clientID)
			break
		}
	}

	http.HandleFunc("/login", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "Simulated login page. In production, implement login form.")
	})

	http.HandleFunc("/consent", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "Simulated consent page. In production, implement consent form.")
	})

	fmt.Println("Login-consent service running on :3000")
	log.Fatal(http.ListenAndServe(":3000", nil))
}
