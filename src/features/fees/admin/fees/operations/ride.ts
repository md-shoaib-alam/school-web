export type Ride = {
  id: string;
  routeId: string;
  route: string;
  vehicle: string;
  name: string;
  last: string;
  occupied: number;
  capacity: number;
  pauses: string[][];
};
