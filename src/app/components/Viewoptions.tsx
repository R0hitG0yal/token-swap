"use client";
import Image from "next/image";
import { MAINNET_TOKENS, Token } from "../utils";

interface PriceViewProps {
  sell?: boolean;
  selectedToken: Token;
  sellValue: number;
  setSelectedToken: (token: Token) => void;
  setsellValue: (value: number) => void;
}

export default function ViewOptions({
  sell = true,
  selectedToken,
  sellValue,
  setSelectedToken,
  setsellValue,
}: PriceViewProps) {
  if (!selectedToken) {
    return (
      <div className="text-center text-orange-300 p-8">
        Loading token info...
      </div>
    );
  }

  return (
    <div>
      <label
        className={`text-xl ${
          sell ? "mb-4" : "my-4"
        } block tracking-wide text-left`}
      >
        {sell ? `Sell` : `Buy`} :
      </label>
      <div className="w-full bg-slate-800 p-4 rounded-xl grid grid-cols-4 gap-4 items-center">
        <div className="col-span-2 flex items-center space-x-4">
          <div className="flex-shrink-0">
            <Image
              className="rounded-full border-2 border-amber-400 shadow-md"
              height={48}
              width={48}
              src={selectedToken.logoURI}
              alt={selectedToken.symbol}
            />
          </div>
          <select
            name="Tokens"
            className="px-4 py-2 rounded-lg bg-slate-900 text-orange-200 border border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-400 transition"
            value={selectedToken.name}
            onChange={(e) => {
              const token = MAINNET_TOKENS.find(
                (token) => token.name === e.target.value
              );
              if (token) setSelectedToken(token);
            }}
          >
            {MAINNET_TOKENS.map((t: Token) => (
              <option key={t.address} value={t.name}>
                {t.symbol}
              </option>
            ))}
          </select>
        </div>
        <input
          type="number"
          min="0"
          step="any"
          value={sellValue}
          placeholder="Amount"
          className="col-span-2 px-4 py-2 rounded-lg bg-slate-900 text-orange-200 border border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-400 transition text-right font-semibold"
          onChange={(e) => setsellValue(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
