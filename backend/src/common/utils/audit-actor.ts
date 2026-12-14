import { Principal } from '../interfaces/principal';

export interface Actor {
  actorType: string;
  actorName: string;
}

export function actorFromPrincipal(principal: Principal): Actor {
  return {
    actorType: 'USER',
    actorName: principal.email || principal.name || 'unknown-user',
  };
}
