import { useState } from "react";
import { BrowserProvider, Contract, formatEther , parseEther } from "ethers";
import abi from "./abi.json";

const ADDRESS = "0xc4A30551520a3FDA877F2341Df9a04655B57a1EC";

export default function App() {
  const [account, setAccount] = useState("");
  const [owner, setOwner] = useState("");
  const [minFund, setMinFund] = useState("");
  const [balance, setBalance] = useState("");
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("0.001");
  const [txHash, setTxHash] = useState("");
  const [status, setStatus] = useState("");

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
  async function fund() {
  setError("");
  setStatus("");
  try {
    const provider = new BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();
    if (network.chainId !== 11155111n) {
      setError("Switch MetaMask to Sepolia first.");
      return;
    }
    const signer = await provider.getSigner();
    const contract = new Contract(ADDRESS, abi, signer); // signer = can send transactions
    const tx = await contract.fund({ value: parseEther(amount) });
    setTxHash(tx.hash);
    setStatus("Waiting for confirmation...");
    await tx.wait();
    setStatus("Confirmed");
    await read();
  } catch (e) {
    setError(e.shortMessage || e.message);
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
       <div style={{ marginTop: 16 }}>
       <input value={amount} onChange={(e) => setAmount(e.target.value)} /> ETH{" "}
        <button onClick={fund}>Fund</button>
      </div>
      {status && <p>{status}</p>}
      {txHash && (
        <p>
          <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer">
            View transaction
          </a>
        </p>
      )}
    </div>
  );
}