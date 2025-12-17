# OneBuy EPOS Helper

A secure HTTPS bridge server that forwards EPOS requests from localhost to integration.epos.uz.

## Installation

### Prerequisites

- Node.js (v14 or higher recommended)
- npm (comes with Node.js)

### Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd onebuy-epos-helper
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up SSL certificates**

   The application requires SSL certificates to run the HTTPS server. Make sure you have the following files in the `certs/` directory:

   - `certs/localhost.key`
   - `certs/localhost.crt`

4. **Run the application**

   ```bash
   node index.js
   ```

   The server will start on `https://localhost:8347` and forward requests to `http://integration.epos.uz:8347/uzpos`

## Usage

Send POST requests to `https://localhost:8347/uzpos` with JSON payload. The server will forward the request to the EPOS integration endpoint and return the response.
