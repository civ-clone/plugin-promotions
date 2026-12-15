import { expect } from 'chai';
import i18next from 'i18next';
import { promotions } from '@civ-clone/promotions/Promotions';

describe('ui-promotions translations', (): void => {
  before(async (): Promise<void> => {
    await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    // As the page loads them, once i18next is set up.
    require('../translations/en');
  });

  it("names each promotion where a unit's improvements are named, as its Civilopedia page does", (): void => {
    promotions.forEach((PromotionType): void => {
      const name = i18next.t(`Improvement.${PromotionType.name}.name`, {
        ns: 'unit',
        defaultValue: PromotionType.name,
      });

      expect(name).to.not.equal(PromotionType.name);
      expect(name).to.equal(
        i18next.t(`Civilopedia.name.${PromotionType.name}`)
      );
    });
  });
});
