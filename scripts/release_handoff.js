'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { command } = require('./materials_git_gate');

function isPrivate(file) {
  return /^(?:assets\/audio\/|assets\/data\/word_pronunciation\.json$|artifacts\/|visual-regression\/(?:screenshots|diffs)\/|\.claude\/|site-dist\/|\.env(?:\.|$))|\.(mp3|wav|ogg|opus|aac|m4a|flac)$/i.test(file);
}

function recommend(files) {
  if (files.some(file => /^(?:\.github\/|scripts\/release_|assets\/js\/(?:study-session|review-store|storage))/.test(file))) return 'complex';
  return files.length && files.every(file => /^(?:docs\/|.*\.md$)/.test(file)) ? 'simple' : 'standard';
}

function inventory(cwd) {
  const list = args => command('git',args,cwd).toString('utf8').split('\0').filter(Boolean);
  const staged = list(['diff','--cached','--name-only','-z','--no-renames']);
  const working = [...list(['diff','--name-only','-z','--no-renames']), ...list(['ls-files','--others','--exclude-standard','-z'])];
  return { staged: staged.filter(f=>!isPrivate(f)), pending:working.filter(f=>!isPrivate(f)),
    excluded:working.filter(isPrivate).length, blocked:staged.filter(isPrivate).length };
}

function handoff(cwd,folder,{ sha,tree,base,tier },opt) {
  const git=(...args)=>command('git',args,cwd).toString().trim();
  const clean = text => String(text).replace(/[\x00-\x1f]+/g,' ').slice(0,200);
  const group = files => files.slice(0,8).map(clean).join(', ').slice(0,280) + (files.length>8 ? ' … ('+files.length+' total)' : '') || 'none';
  const info = inventory(cwd);
  const notesFile = path.join(folder,'notes.json');
  const notes = fs.existsSync(notesFile) ? JSON.parse(fs.readFileSync(notesFile)) : {};
  for (const key of ['task','next','risk']) if (opt[key] !== undefined) notes[key]=clean(opt[key]);
  fs.writeFileSync(notesFile,JSON.stringify(notes));
  const names = {simple:'primary only',standard:'primary + reviewer for release risk',complex:'primary + tester + reviewer'};
  const lines = [
    '# Malti Notes handoff', '',
    'Generated '+new Date().toISOString()+'. Verify current Git state before acting. This file grants no publication permission.',
    'Task: '+(notes.task||'See the current request.'),
    'Branch: '+clean(git('branch','--show-current'))+' · HEAD '+sha+' · origin/main (local ref) '+base,
    'Index tree: '+tree,
    'Release mode: '+tier+' ('+names[tier]+')',
    'Outgoing: '+(git('log','-3','--format=%h %s',base+'..'+sha).split('\n').map(clean).join(' / ') || 'none'),
    'Staged: '+group(info.staged),
    'Working only: '+group(info.pending),
    'Local-only paths: '+info.excluded+' excluded, '+info.blocked+' staged. Keep audio and reports local.',
    '', '## Last local results'
  ];
  for (const action of ['prepare','validate','publish','watch','verify']) {
    const file = path.join(folder,action+'.json');
    if (!fs.existsSync(file)) continue;
    const r=JSON.parse(fs.readFileSync(file));
    const same=['prepare','validate'].includes(action) ? r.tree===tree && r.base===base && r.tier===tier : r.sha===sha;
    lines.push('- '+action+' '+r.status+' ['+r.tier+']'+(same?'':' (different scope)')+' · '+r.date+' · '+(r.page || r.log));
  }
  lines.push('', 'Risk: '+(notes.risk||'Check local exclusions and required gates.'),
    'Next: '+(notes.next||'Confirm scope with the current request.'),
    'Start: npm run agents:start -- --release '+tier+' (add --current only for this project in an external chat).');
  const file=path.join(folder,'handoff.md');
  fs.writeFileSync(file,lines.join('\n')+'\n');
  console.log(path.relative(cwd,file), '·',info.staged.length,'staged ·',info.pending.length,'working only ·',info.blocked,'blocked');
}

module.exports={ handoff, inventory, isPrivate, recommend };
