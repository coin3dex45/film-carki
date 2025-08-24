/**
 * Sayfa scroll yardımcı fonksiyonları
 */
export class ScrollUtils {
  /**
   * Belirli bir elemana yumuşak scroll yapar
   * @param elementId - Scroll yapılacak element ID'si
   * @param behavior - Scroll davranışı ('smooth' | 'instant' | 'auto')
   * @param block - Dikey hizalama ('start' | 'center' | 'end' | 'nearest')
   * @param inline - Yatay hizalama ('start' | 'center' | 'end' | 'nearest')
   */
  static scrollToElement(
    elementId: string, 
    behavior: ScrollBehavior = 'smooth',
    block: ScrollLogicalPosition = 'center',
    inline: ScrollLogicalPosition = 'nearest'
  ): boolean {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ 
        behavior, 
        block,
        inline 
      });
      console.log(`📍 ${elementId} elementine kaydırılıyor...`);
      return true;
    }
    console.warn(`⚠️ ${elementId} elementi bulunamadı`);
    return false;
  }

  /**
   * Öneri sonucuna scroll yapar
   */
  static scrollToResult(): boolean {
    return this.scrollToElement('suggestion-result');
  }

  /**
   * Sayfa başına scroll yapar
   */
  static scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Sayfa sonuna scroll yapar
   */
  static scrollToBottom(): void {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }
}
