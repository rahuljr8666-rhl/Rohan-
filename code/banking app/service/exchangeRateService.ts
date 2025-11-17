export const getExchangeRate = async (baseCurrency: string, targetCurrency: string): Promise<number> => {
  if (baseCurrency === targetCurrency) {
    return 1;
  }

  try {
    const response = await fetch(`https://api.frankfurter.app/latest?from=${baseCurrency}&to=${targetCurrency}`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null); // Try to parse error response
      const errorMessage = errorData?.message || `Network response was not ok: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    if (data.rates && data.rates[targetCurrency]) {
      return data.rates[targetCurrency];
    } else {
      throw new Error(`Could not find an exchange rate for ${targetCurrency} from ${baseCurrency}. The currency may not be supported.`);
    }
  } catch (error: any) {
    console.error("Failed to fetch exchange rate:", error);
    throw new Error(error.message || "Could not retrieve the latest exchange rate. Please check your network connection and try again.");
  }
};
