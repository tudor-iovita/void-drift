export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  UPGRADE_SHOP: 'UPGRADE_SHOP',
  GAME_OVER: 'GAME_OVER'
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [GAME_STATES.MENU]: [GAME_STATES.PLAYING],
  [GAME_STATES.PLAYING]: [GAME_STATES.PAUSED, GAME_STATES.UPGRADE_SHOP, GAME_STATES.GAME_OVER],
  [GAME_STATES.PAUSED]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.UPGRADE_SHOP]: [GAME_STATES.PLAYING, GAME_STATES.MENU],
  [GAME_STATES.GAME_OVER]: [GAME_STATES.MENU, GAME_STATES.PLAYING]
});

export class StateMachine {
  constructor(initialState = GAME_STATES.MENU) {
    this.current = initialState;
    this.previous = null;
    this.handlers = new Map();
  }

  register(state, callbacks) {
    this.handlers.set(state, callbacks);
    return this;
  }

  is(state) {
    return this.current === state;
  }

  canTransition(nextState) {
    const allowed = ALLOWED_TRANSITIONS[this.current];
    return Boolean(allowed && allowed.indexOf(nextState) !== -1);
  }

  transition(nextState, payload) {
    if (nextState === this.current || !this.canTransition(nextState)) {
      return false;
    }

    const currentHandler = this.handlers.get(this.current);
    if (currentHandler && typeof currentHandler.exit === 'function') {
      currentHandler.exit(nextState, payload);
    }

    this.previous = this.current;
    this.current = nextState;

    const nextHandler = this.handlers.get(this.current);
    if (nextHandler && typeof nextHandler.enter === 'function') {
      nextHandler.enter(this.previous, payload);
    }

    return true;
  }

  update(dt) {
    const handler = this.handlers.get(this.current);
    if (handler && typeof handler.update === 'function') {
      handler.update(dt);
    }
  }

  render(ctx, alpha) {
    const handler = this.handlers.get(this.current);
    if (handler && typeof handler.render === 'function') {
      handler.render(ctx, alpha);
    }
  }
}
