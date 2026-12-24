/*
 * The isometric figures the sector packs name, by slug: what SectorAgenda draws in its header,
 * legend and empty states. Each one is a figure file of the isometric family.
 */
import type { Figure } from "../isometric/types";
import afriqueZemidjan from "../isometric/figures/afrique-zemidjan";
import armchair from "../isometric/figures/armchair";
import attendanceSheet from "../isometric/figures/attendance-sheet";
import gavel from "../isometric/figures/gavel";
import barberChair from "../isometric/figures/barber-chair";
import receptionBell from "../isometric/figures/reception-bell";
import servingCloche from "../isometric/figures/serving-cloche";
import communicationHeadset from "../isometric/figures/communication-headset";
import communicationMegaphone from "../isometric/figures/communication-megaphone";
import djembe from "../isometric/figures/djembe";
import educationBlackboard from "../isometric/figures/education-blackboard";
import educationSchoolBuilding from "../isometric/figures/education-school-building";
import educationSchoolBus from "../isometric/figures/education-school-bus";
import educationSchoolDesk from "../isometric/figures/education-school-desk";
import fichiersBinders from "../isometric/figures/fichiers-binders";
import giftBox from "../isometric/figures/gift-box";
import industrieControlPanel from "../isometric/figures/industrie-control-panel";
import industrieToolbox from "../isometric/figures/industrie-toolbox";
import interfaceColorPalette from "../isometric/figures/interface-color-palette";
import laptop from "../isometric/figures/laptop";
import maisonBed from "../isometric/figures/maison-bed";
import maisonDiningTable from "../isometric/figures/maison-dining-table";
import planner from "../isometric/figures/planner";
import santeAmbulance from "../isometric/figures/sante-ambulance";
import santeBloodPressure from "../isometric/figures/sante-blood-pressure";
import santeDentalChair from "../isometric/figures/sante-dental-chair";
import santeDumbbellRack from "../isometric/figures/sante-dumbbell-rack";
import santeFirstAidKit from "../isometric/figures/sante-first-aid-kit";
import santeHealthPost from "../isometric/figures/sante-health-post";
import santeHeartMonitor from "../isometric/figures/sante-heart-monitor";
import santeHospital from "../isometric/figures/sante-hospital";
import santeMedicalScale from "../isometric/figures/sante-medical-scale";
import santePharmacy from "../isometric/figures/sante-pharmacy";
import santePillBottle from "../isometric/figures/sante-pill-bottle";
import santeSyringe from "../isometric/figures/sante-syringe";
import santeTestTubes from "../isometric/figures/sante-test-tubes";
import signature from "../isometric/figures/signature";
import transportCar from "../isometric/figures/transport-car";
import transportCarLift from "../isometric/figures/transport-car-lift";
import videoConference from "../isometric/figures/video-conference";

export const SECTOR_FIGURES: Record<string, Figure> = {
  "afrique-zemidjan": afriqueZemidjan,
  "armchair": armchair,
  "attendance-sheet": attendanceSheet,
  "gavel": gavel,
  "barber-chair": barberChair,
  "reception-bell": receptionBell,
  "serving-cloche": servingCloche,
  "communication-headset": communicationHeadset,
  "communication-megaphone": communicationMegaphone,
  "djembe": djembe,
  "education-blackboard": educationBlackboard,
  "education-school-building": educationSchoolBuilding,
  "education-school-bus": educationSchoolBus,
  "education-school-desk": educationSchoolDesk,
  "fichiers-binders": fichiersBinders,
  "gift-box": giftBox,
  "industrie-control-panel": industrieControlPanel,
  "industrie-toolbox": industrieToolbox,
  "interface-color-palette": interfaceColorPalette,
  "laptop": laptop,
  "maison-bed": maisonBed,
  "maison-dining-table": maisonDiningTable,
  "planner": planner,
  "sante-ambulance": santeAmbulance,
  "sante-blood-pressure": santeBloodPressure,
  "sante-dental-chair": santeDentalChair,
  "sante-dumbbell-rack": santeDumbbellRack,
  "sante-first-aid-kit": santeFirstAidKit,
  "sante-health-post": santeHealthPost,
  "sante-heart-monitor": santeHeartMonitor,
  "sante-hospital": santeHospital,
  "sante-medical-scale": santeMedicalScale,
  "sante-pharmacy": santePharmacy,
  "sante-pill-bottle": santePillBottle,
  "sante-syringe": santeSyringe,
  "sante-test-tubes": santeTestTubes,
  "signature": signature,
  "transport-car": transportCar,
  "transport-car-lift": transportCarLift,
  "video-conference": videoConference,
};
