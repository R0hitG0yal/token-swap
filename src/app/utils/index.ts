import type { Address } from "viem";

export interface Token {
  name: string;
  address: string;
  symbol: string;
  decimals: number;
  chainId: number;
  logoURI: string;
}

export const MAINNET_TOKENS: Token[] = [
  {
    chainId: 1,
    name: "Wrapped Sol",
    symbol: "Wrapped Sol",
    decimals: 9,
    address: "So11111111111111111111111111111111111111112",
    logoURI:
      "https://wsrv.nl/?w=48&h=48&url=https%3A%2F%2Fraw.githubusercontent.com%2Fsolana-labs%2Ftoken-list%2Fmain%2Fassets%2Fmainnet%2FSo11111111111111111111111111111111111111112%2Flogo.png",
  },
  {
    chainId: 1,
    name: "Pump",
    symbol: "PUMP",
    decimals: 6,
    address: "pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn",
    logoURI:
      "https://assets.coingecko.com/coins/images/67164/standard/pump.jpg?1751949376",
  },
  {
    chainId: 1,
    name: "USDC",
    symbol: "USDC",
    decimals: 6,
    address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    logoURI:
      "https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694",
  },
  {
    chainId: 1,
    name: "Jupiter",
    symbol: "JUP",
    decimals: 6,
    address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    logoURI:
      "https://wsrv.nl/?w=48&h=48&url=https%3A%2F%2Fstatic.jup.ag%2Fjup%2Ficon.png",
  },
  {
    chainId: 1,
    name: "Official Trump",
    symbol: "Trump",
    decimals: 6,
    address: "6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN",
    logoURI:
      "https://wsrv.nl/?w=48&h=48&url=https%3A%2F%2Farwea…net%2FVQrPjACwnQRmxdKBTqNwPiyo65x7LAT773t8Kd7YBzw",
  },
];
