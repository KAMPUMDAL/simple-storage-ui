import { useState } from "react";
import { BrowserProvider } from "ethers";

export default function App() {
  const [account, setAccount] = useState("");
  const [error, setError] = useState("");

  async function connect() {
    setError("");
    if (!window.ethereum) {
      setError("MetaMask not found. Install it first.");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>SimpleStorage UI</h1>
      <button onClick={connect}>
        {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect wallet"}
      </button>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </div>
  );
}