import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./alias-loader.js', pathToFileURL(`${process.cwd()}/tests/`));
