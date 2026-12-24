import fs from 'fs';
import path from 'path';
import { defineCollection, z } from 'astro:content';

// Define collections for commands, skills, and shared gates.
// These are the primary input data sources that the generator processes.

const commandsCollection = defineCollection('commands', async ({ dirs }) => {
  // This function allows the generator script to easily discover the source markdown files.
  // The generator needs to match the directory structure, not just the file names.
  // For now, keep it simple: discover all markdown in `commands/`
});

const skillsCollection = defineCollection('skills', async ({ dirs }) => {});
const sharedCollections = defineCollection('shared', async ({ dirs }) => {});

export const collections = {
  commands: commandsCollection,
  skills: skillsCollection,
  shared: sharedCollections,
};