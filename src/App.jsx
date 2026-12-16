import { useState } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";
import abi from "./abi.json";

const ADDRESS = "0xc4A30551520a3FDA877F2341Df9a04655B57a1EC";

export default function App() {
  const [account, setAccount] = useState("");
  const [owner, setOwner] = useState("");
  const [minFund, setMinFund] = useState("");
  const [balance, setBalance] = useState("");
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

  async function read() {
    setError("");
    try {
      const provider = new BrowserProvider(window.ethereum);
      const contract = new Contract(ADDRESS, abi, provider); // provider = read only, free
      setOwner(await contract.owner());
      setMinFund(formatEther(await contract.MINIMUM_FUND()));
      setBalance(formatEther(await provider.getBalance(ADDRESS)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>FundMe UI</h1>
      <button onClick={connect}>
        {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect wallet"}
      </button>{" "}
      <button onClick={read}>Read</button>
      {owner && <p>Owner: {owner}</p>}
      {minFund && <p>Minimum fund: {minFund} ETH</p>}
      {balance && <p>Contract balance: {balance} ETH</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </div>
  );
}