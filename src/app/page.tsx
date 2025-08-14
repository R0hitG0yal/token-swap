/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { Connection, VersionedTransaction } from "@solana/web3.js";
import axios from "axios";
import { useWallet } from "@solana/wallet-adapter-react";
import { MAINNET_TOKENS, Token } from "../app/utils";
import { useRef, useState, useEffect } from "react";
import ViewOptions from "./components/Viewoptions";

type LastChanged = "sell" | "buy";

export default function Home() {
  const [selectedSellToken, setSelectedSellToken] = useState<Token>(
    MAINNET_TOKENS[0]
  );
  const [sellValue, setSellValue] = useState<number>(1);
  const [selectedBuyToken, setSelectedBuyToken] = useState<Token>(
    MAINNET_TOKENS[1]
  );
  const [buyValue, setBuyValue] = useState<number>(0);
  const [quote, setQuote] = useState<any>(null);
  const [loadingQuote, setLoadingQuote] = useState<boolean>(false);
  const [error, setError] = useState<string[]>([]);
  const [loadingTx, setLoadingTx] = useState<boolean>(false);
  const connection = new Connection(
    "https://solana-mainnet.g.alchemy.com/v2/HCigd_iLz5HmXTLByQ4A5m7mvDbP44WA"
  );
  const wallet = useWallet();
  const lastChangedRef = useRef<LastChanged>("sell");

  // Helper: Fetch quote from Jupiter based on side & value
  const fetchQuote = async (
    whichChanged: LastChanged,
    sellAmount: number,
    buyAmount: number
  ) => {
    setLoadingQuote(true);
    setError([]);
    try {
      let params;
      if (whichChanged === "sell") {
        const amount = Math.floor(
          sellAmount * Math.pow(10, selectedSellToken.decimals)
        );
        if (amount <= 0) throw new Error("Enter an amount greater than 0");
        params = {
          inputMint: selectedSellToken.address,
          outputMint: selectedBuyToken.address,
          amount: amount,
          slippageBps: 50,
        };
      } else {
        // If setting by buy (output) value, use swapMode=ExactOut
        const amount = Math.floor(
          buyAmount * Math.pow(10, selectedBuyToken.decimals)
        );
        if (amount <= 0) throw new Error("Enter an amount greater than 0");
        params = {
          inputMint: selectedSellToken.address,
          outputMint: selectedBuyToken.address,
          amount: amount,
          slippageBps: 50,
          swapMode: "ExactOut",
        };
      }
      const result = await axios.get("https://quote-api.jup.ag/v6/quote", {
        params,
      });
      setQuote(result.data);

      // Update the counterpart amount field based on which side changed
      if (whichChanged === "sell") {
        setBuyValue(
          result.data.outAmount
            ? parseFloat(
                (
                  +result.data.outAmount /
                  Math.pow(10, selectedBuyToken.decimals)
                ).toFixed(6)
              )
            : 0
        );
      } else {
        setSellValue(
          result.data.inAmount
            ? parseFloat(
                (
                  +result.data.inAmount /
                  Math.pow(10, selectedSellToken.decimals)
                ).toFixed(6)
              )
            : 0
        );
      }
    } catch (err: any) {
      setQuote(null);
      setError([err?.message || "Failed to fetch quote."]);
    }
    setLoadingQuote(false);
  };

  // Handlers for input changes
  const handleSellValueChange = (value: number) => {
    lastChangedRef.current = "sell";
    setSellValue(value);
    if (
      selectedSellToken &&
      selectedBuyToken &&
      value > 0 &&
      selectedSellToken.address !== selectedBuyToken.address
    ) {
      fetchQuote("sell", value, buyValue);
    } else {
      setBuyValue(0);
      setQuote(null);
    }
  };

  const handleBuyValueChange = (value: number) => {
    lastChangedRef.current = "buy";
    setBuyValue(value);
    if (
      selectedSellToken &&
      selectedBuyToken &&
      value > 0 &&
      selectedSellToken.address !== selectedBuyToken.address
    ) {
      fetchQuote("buy", sellValue, value);
    } else {
      setQuote(null);
    }
  };

  // Whenever tokens change, re-fetch current quote if input is valid
  useEffect(() => {
    if (
      selectedSellToken &&
      selectedBuyToken &&
      selectedSellToken.address !== selectedBuyToken.address &&
      (sellValue > 0 || buyValue > 0)
    ) {
      fetchQuote(lastChangedRef.current, sellValue, buyValue);
    } else {
      setQuote(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSellToken, selectedBuyToken]);

  const swap = async () => {
    setError([]);
    setLoadingTx(true);
    try {
      if (!wallet || !wallet.publicKey) throw new Error("Wallet not connected");
      if (!quote) throw new Error("No quote available");
      // Use the fetched quote, NOT hardcoded amounts
      const response = await axios.post(
        "https://quote-api.jup.ag/v6/swap",
        {
          quoteResponse: quote,
          userPublicKey: wallet.publicKey.toString(),
          wrapAndUnwrapSol: true,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const { swapTransaction } = response.data;
      if (!swapTransaction) throw new Error("Swap transaction missing");

      const swapTransactionBuf = Buffer.from(swapTransaction, "base64");
      const transaction = VersionedTransaction.deserialize(swapTransactionBuf);

      if (!wallet.signTransaction)
        throw new Error("Wallet does not support signTransaction");

      const signedTx = await wallet.signTransaction(transaction);
      const rawTransaction = signedTx.serialize();
      const txid = await connection.sendRawTransaction(rawTransaction, {
        skipPreflight: true,
        maxRetries: 2,
      });

      setError([`Success! Tx: https://solscan.io/tx/${txid}`]);
    } catch (err: any) {
      setError([err?.message || "Swap failed"]);
    }
    setLoadingTx(false);
  };

  // Button is only enabled if non-failed quote exists and not loading, tokens are not the same, wallet is present
  const isPlaceOrderEnabled =
    !!quote &&
    !loadingQuote &&
    !loadingTx &&
    selectedSellToken.address !== selectedBuyToken.address &&
    sellValue > 0 &&
    wallet?.publicKey;

  return (
    <div className="mx-auto text-center p-8 text-orange-300 font-sans mb-12 border-2 border-amber-900 w-full max-w-lg rounded-2xl shadow-lg">
      <ViewOptions
        selectedToken={selectedSellToken}
        sellValue={sellValue}
        setSelectedToken={setSelectedSellToken}
        setsellValue={handleSellValueChange}
      />
      <ViewOptions
        sell={false}
        selectedToken={selectedBuyToken}
        sellValue={buyValue}
        setSelectedToken={setSelectedBuyToken}
        setsellValue={handleBuyValueChange}
      />
      {loadingQuote && (
        <div className="text-amber-400 mt-2">Fetching price...</div>
      )}
      {quote && (
        <div className="mt-3 text-green-500 text-sm">
          <div>
            Rate: 1 {selectedSellToken.symbol} ≈{" "}
            {quote.otherAmountThreshold
              ? (quote.outAmount / quote.inAmount).toFixed(6)
              : (quote.outAmount / quote.inAmount).toFixed(6)}{" "}
            {selectedBuyToken.symbol}
          </div>
          <div>
            Est. Received:{" "}
            {quote.outAmount
              ? (
                  quote.outAmount / Math.pow(10, selectedBuyToken.decimals)
                ).toFixed(6)
              : 0}{" "}
            {selectedBuyToken.symbol}
          </div>
          <div>
            Route:{" "}
            {quote && quote.routes && quote.routes.length > 0
              ? quote.routes[0].marketInfos
                  .map((r: any) => r.amm.label || r.marketMeta.amm || "AMM")
                  .join(" → ")
              : "Direct"}
          </div>
        </div>
      )}
      {error.length > 0 && (
        <div className="text-red-400 mt-2">
          {error.map((err, idx) =>
            err.startsWith("Success! Tx:") ? (
              <div key={idx} className="text-green-500 underline">
                <a
                  href={err.replace("Success! Tx: ", "")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {err}
                </a>
              </div>
            ) : (
              <div key={idx}>{err}</div>
            )
          )}
        </div>
      )}
      <button
        className="border-2 rounded-xl mt-6 text-2xl font-bold border-orange-700 px-8 py-2 my-4 disabled:opacity-50"
        disabled={!isPlaceOrderEnabled}
        onClick={swap}
      >
        {loadingTx ? "Processing..." : "Place Order"}
      </button>
    </div>
  );
}
