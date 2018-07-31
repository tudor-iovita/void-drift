export class SpatialGrid {
  constructor(cellSize = 128) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
    this.cells = new Map();
    this.activeBuckets = [];
    this.bucketPool = [];
    this.queryId = 0;
    this.queryResults = [];
  }

  _hash(cx, cy) {
    return `${cx},${cy}`;
  }

  _acquireBucket() {
    if (this.bucketPool.length > 0) {
      return this.bucketPool.pop();
    }
    return [];
  }

  clear() {
    for (let i = 0; i  src/systems/SpatialGrid.js << 'EOF'
export class SpatialGrid {
  constructor(cellSize = 128) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
    this.cells = new Map();
    this.activeBuckets = [];
    this.bucketPool = [];
    this.queryId = 0;
    this.queryResults = [];
  }

  _hash(cx, cy) {
    return ((cx + 32768) << 16) | ((cy + 32768) & 0xffff);
  }

  _acquireBucket() {
    if (this.bucketPool.length > 0) {
      return this.bucketPool.pop();
    }
    return [];
  }

  clear() {
    for (let i = 0; i < this.activeBuckets.length; i += 1) {
      const bucket = this.activeBuckets[i];
      bucket.length = 0;
      this.bucketPool.push(bucket);
    }
    this.activeBuckets.length = 0;
    this.cells.clear();
  }

  insert(entity) {
    const r = entity.radius || 0;
    const minX = Math.floor((entity.pos.x - r) * this.invCellSize);
    const maxX = Math.floor((entity.pos.x + r) * this.invCellSize);
    const minY = Math.floor((entity.pos.y - r) * this.invCellSize);
    const maxY = Math.floor((entity.pos.y + r) * this.invCellSize);

    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        const key = this._hash(cx, cy);
        let bucket = this.cells.get(key);
        if (!bucket) {
          bucket = this._acquireBucket();
          this.cells.set(key, bucket);
          this.activeBuckets.push(bucket);
        }
        bucket.push(entity);
      }
    }
  }

  queryRadius(x, y, radius, out = this.queryResults) {
    out.length = 0;
    this.queryId += 1;
    const stamp = this.queryId;

    const minX = Math.floor((x - radius) * this.invCellSize);
    const maxX = Math.floor((x + radius) * this.invCellSize);
    const minY = Math.floor((y - radius) * this.invCellSize);
    const maxY = Math.floor((y + radius) * this.invCellSize);

    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        const bucket = this.cells.get(this._hash(cx, cy));
        if (!bucket) {
          continue;
        }
        for (let i = 0; i < bucket.length; i += 1) {
          const item = bucket[i];
          if (item._lastQueryId !== stamp) {
            item._lastQueryId = stamp;
            out.push(item);
          }
        }
      }
    }

    return out;
  }
}
