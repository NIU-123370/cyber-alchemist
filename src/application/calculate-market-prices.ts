import { IMarketRepository } from "@/domain/ports/IMarketRepository";
import { MarketPrice } from "@/domain/entities/MarketTrend";

export class CalculateMarketPricesUseCase {
  constructor(private marketRepo: IMarketRepository) {}

  async execute(): Promise<MarketPrice[]> {
    return this.marketRepo.calculateCurrentPrices();
  }
}
