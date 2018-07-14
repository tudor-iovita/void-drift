export class ObjectPool {
  constructor(factoryFn, initialSize = 64) {
    this.factory = factoryFn;
    this.items = new Array(initialSize);
    this.freeList = new Array(initialSize);
    this.freeTop = 0;

    for (let i = 0; i < initialSize; i += 1) {
      const item = this.factory();
      item._poolIndex = i;
      item.active = false;
      this.items[i] = item;
      this.freeList[this.freeTop] = item;
      this.freeTop += 1;
    }
  }

  acquire() {
    let item;
    if (this.freeTop > 0) {
      this.freeTop -= 1;
      item = this.freeList[this.freeTop];
      this.freeList[this.freeTop] = null;
    } else {
      item = this.factory();
      item._poolIndex = this.items.length;
      this.items.push(item);
    }

    item.active = true;
    return item;
  }

  release(item) {
    if (!item || !item.active) {
      return;
    }
    item.active = false;
    this.freeList[this.freeTop] = item;
    this.freeTop += 1;
  }
}
