import type { Driver, Duty, Route, Vehicle } from "./types";

export const drivers: Driver[] = [
  { id:"DRV-1042", firstName:"Carlos", lastName:"Ramírez", birthdate:"1990-06-14", dni:"V-12845936", email:"carlos.ramirez@wawa.com", phoneNumber:"+58 412 884 2190", avatar:"", isActive:true },
  { id:"DRV-1088", firstName:"María", lastName:"González", birthdate:"1988-02-21", dni:"V-20481935", email:"maria.gonzalez@wawa.com", phoneNumber:"+57 300 776 4410", avatar:"", isActive:true },
  { id:"DRV-1103", firstName:"Luis", lastName:"Fernández", birthdate:"1992-11-03", dni:"V-30991522", email:"luis.fernandez@wawa.com", phoneNumber:"+502 5512 9081", avatar:"", isActive:true },
  { id:"DRV-1127", firstName:"Andrea", lastName:"Pérez", birthdate:"1995-04-17", dni:"V-11882304", email:"andrea.perez@wawa.com", phoneNumber:"+58 424 118 3302", avatar:"", isActive:false },
  { id:"DRV-1140", firstName:"Jorge", lastName:"Rodríguez", birthdate:"1986-09-09", dni:"V-27660418", email:"jorge.rodriguez@wawa.com", phoneNumber:"+57 315 662 7740", avatar:"", isActive:true },
  { id:"DRV-1162", firstName:"Sofía", lastName:"Martínez", birthdate:"1993-01-28", dni:"V-19337721", email:"sofia.martinez@wawa.com", phoneNumber:"+58 416 220 9184", avatar:"", isActive:true },
];

export const vehicles: Vehicle[] = [
  { id:"VEH-1284", name:"Kangoo 01", brand:"Renault", model:"Kangoo", plate:"ABC-1284", maxPassengers:18, color:"Blanco perla", isActive:true },
  { id:"VEH-7712", name:"Sprinter 02", brand:"Mercedes", model:"Sprinter", plate:"XYZ-7712", maxPassengers:32, color:"Gris metal", isActive:true },
  { id:"VEH-4401", name:"Transit 03", brand:"Ford", model:"Transit", plate:"MNB-4401", maxPassengers:24, color:"Azul", isActive:true },
  { id:"VEH-2210", name:"Hiace 04", brand:"Toyota", model:"Hiace", plate:"QWE-2210", maxPassengers:14, color:"Blanco", isActive:false },
  { id:"VEH-9083", name:"Express 05", brand:"Chevrolet", model:"Express", plate:"RTY-9083", maxPassengers:28, color:"Negro", isActive:true },
  { id:"VEH-5619", name:"Crafter 06", brand:"Volkswagen", model:"Crafter", plate:"JKL-5619", maxPassengers:16, color:"Plata", isActive:true },
];

export const routes: Route[] = [
  { id:"RT-CCS-04", name:"Ruta Norte — Planta Valencia", points:[{x:10.319,y:-67.029},{x:10.402,y:-67.055},{x:10.489,y:-67.088}], isActive:true },
  { id:"RT-CCS-11", name:"Ruta Sur — Parque Industrial", points:[{x:10.181,y:-67.021},{x:10.215,y:-67.048}], isActive:true },
  { id:"RT-VLN-02", name:"Ruta Centro — Casco Urbano", points:[{x:10.174,y:-67.181},{x:10.196,y:-67.164},{x:10.221,y:-67.149}], isActive:true },
  { id:"RT-MRG-07", name:"Ruta Este — Zona Franca", points:[{x:10.284,y:-67.201},{x:10.301,y:-67.187}], isActive:true },
  { id:"RT-BQR-03", name:"Ruta Oeste — Agroindustrial", points:[{x:10.062,y:-69.331},{x:10.091,y:-69.302}], isActive:false },
  { id:"RT-CCS-18", name:"Ruta Aeropuerto — Terminal 4", points:[{x:10.598,y:-67.098},{x:10.611,y:-67.072}], isActive:true },
];

export const duties: Duty[] = [
  { id:"DT-8841", routeId:"RT-CCS-04", vehicleId:"VEH-1284", driverId:"DRV-1042", startAt:"2026-05-23T07:30:00", endAt:"2026-05-23T08:28:00", isActive:true },
  { id:"DT-8842", routeId:"RT-CCS-11", vehicleId:"VEH-7712", driverId:"DRV-1088", startAt:"2026-05-23T08:15:00", endAt:"2026-05-23T09:22:00", isActive:true },
  { id:"DT-8843", routeId:"RT-VLN-02", vehicleId:"VEH-4401", driverId:"DRV-1103", startAt:"2026-05-23T09:00:00", endAt:"2026-05-23T09:58:00", isActive:true },
  { id:"DT-8844", routeId:"RT-MRG-07", vehicleId:"VEH-2210", driverId:"DRV-1140", startAt:"2026-05-23T10:45:00", endAt:"2026-05-23T11:36:00", isActive:true },
  { id:"DT-8845", routeId:"RT-CCS-18", vehicleId:"VEH-9083", driverId:"DRV-1127", startAt:"2026-05-23T14:20:00", endAt:"2026-05-23T15:18:00", isActive:true },
  { id:"DT-8846", routeId:"RT-BQR-03", vehicleId:"VEH-5619", driverId:"DRV-1162", startAt:"2026-05-23T16:00:00", endAt:"2026-05-23T16:52:00", isActive:false },
];
