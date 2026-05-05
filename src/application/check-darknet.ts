import { DarknetState, DARKNET_CONFIG } from "../domain/entities/Darknet";

export class CheckDarknetUseCase {
  execute(): DarknetState {
    const now = new Date();
    const hour = now.getHours();
    const isDarknetHours = hour >= DARKNET_CONFIG.START_HOUR && hour < DARKNET_CONFIG.END_HOUR;

    return {
      isDarknetHours,
      currentHour: hour,
    };
  }

  shouldBoostRarity(): boolean {
    const state = this.execute();
    if (!state.isDarknetHours) return false;
    return Math.random() < DARKNET_CONFIG.BASE_UPGRADE_CHANCE * DARKNET_CONFIG.UR_BOOST_RATE;
  }
}
