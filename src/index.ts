#!/usr/bin/env node

import { argv } from "process";
import { createParser } from "./cli";

createParser(argv);
