// Postgres enums, straight from the generated types: a migration that adds a value
// reaches every schema and type below with `pnpm db:types`, without editing lists by hand.
import { Constants, type Database } from '@/lib/database.types';

type Enums = Database['public']['Enums'];

export type PetSpecies = Enums['pet_species'];
export type PetGender = Enums['pet_gender'];
export type ContactRelation = Enums['contact_relation'];
export type MedalStatus = Enums['medal_status'];
export type TokenKind = Enums['token_kind'];

export const PET_SPECIES = Constants.public.Enums.pet_species;
export const PET_GENDERS = Constants.public.Enums.pet_gender;
export const CONTACT_RELATIONS = Constants.public.Enums.contact_relation;
export const MEDAL_STATUSES = Constants.public.Enums.medal_status;
