package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"strconv"

	client "github.com/ory/hydra-client-go/v2"
)

func main() {
	clientName := "example_client"

	// Prepare OAuth2 client definition
	oAuth2Client := *client.NewOAuth2Client()
	oAuth2Client.SetClientId("example_client_id")
	oAuth2Client.SetClientName(clientName)

	// Configure API client for Hydra Admin API
	configuration := client.NewConfiguration()
	configuration.Servers = []client.ServerConfiguration{
		{
			URL: "http://localhost:4445", // Admin API URL
		},
	}
	apiClient := client.NewAPIClient(configuration)

	// Create client
	resp, r, err := apiClient.OAuth2API.CreateOAuth2Client(context.Background()).
		OAuth2Client(oAuth2Client).
		Execute()

	if err != nil {
		if r != nil && r.StatusCode == http.StatusConflict {
			fmt.Fprintf(os.Stderr, "Conflict: client already exists: %v\n", err)
		} else {
			fmt.Fprintf(os.Stderr, "Error creating client: %v\n", err)
			if r != nil {
				fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
			}
			return
		}
	} else {
		fmt.Fprintf(os.Stdout, "Created client with name %s\n", resp.GetClientName())
	}

	// List clients (v2 uses PageSize & PageToken instead of Limit/Offset)
	pageSize := int64(20)
	pageToken := strconv.Itoa(0)

	clients, r, err := apiClient.OAuth2API.ListOAuth2Clients(context.Background()).
		PageSize(pageSize).
		PageToken(pageToken).
		Execute()

	if err != nil {
		fmt.Fprintf(os.Stderr, "Error listing clients: %v\n", err)
		if r != nil {
			fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
		}
		return
	}

	fmt.Fprintf(os.Stdout, "We have %d clients\n", len(clients))
	if len(clients) > 0 {
		fmt.Fprintf(os.Stdout, "First client name: %s\n", clients[0].GetClientName())
	}
}
