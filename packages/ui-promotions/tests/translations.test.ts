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

  it("gives each promotion's icon a fallback of a letter for its line, and its level where the line has levels", (): void => {
    const initials = promotions.map((PromotionType) =>
        i18next.t(`Promotions.initial.${PromotionType.name}`)
      ),
      lineOf = (initial: string): string => initial.charAt(0);

    initials.forEach((initial): void => {
      expect(initial).to.match(/^[A-Z][1-9]?$/);
    });

    // Unique in the set, and each line's letter its own.
    expect(new Set(initials).size).to.equal(initials.length);

    promotions.forEach((PromotionType, index): void => {
      const line = PromotionType.name.replace(/I*Promotion$/, '');

      promotions.forEach((Other, otherIndex): void => {
        if (Other.name.replace(/I*Promotion$/, '') !== line) {
          expect(lineOf(initials[otherIndex]!)).to.not.equal(
            lineOf(initials[index]!)
          );
        }
      });
    });
  });
});
