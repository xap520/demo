const execSync = require('child_process').execSync;

// import {execSync} from 'child_process'
const getSubBranch = () => {
  const str_branch = execSync('git submodule foreach git rev-parse --abbrev-ref HEAD')
    .toString()
    .replace(/\s+/, '');
  const arr_branch = str_branch.replace(/Entering( )?/g, '').split(/\n/g);
  const _arr = arr_branch.filter((o) => o);
  const ss = _arr
    .map((i, index) => {
      if (index % 2 === 0) {
        const _str = i.replace(/\"/g, '').replace(/\'/g, '');
        const nameIndex = _str.lastIndexOf('/');
        const name = _str.slice(nameIndex + 1);
        return {
          name,
          branch: _arr[index + 1]
        };
      }
      return null;
    })
    .filter((o) => o);
  return ss;
};
const getSubHash = () => {
  const commit = execSync('git submodule').toString().trim();
  const _arr = commit.split(/\n/g).filter((o) => Boolean(o));
  const a = _arr.map((o) => {
    const b = o.replace(/\([a-z0-9\-\.]+\)/g, '').trim();
    return b;
  });
  const c = a.map((d) => {
    const e = d
      .split(' ')[0]
      .replace(/(\+)?(\-)?/g, '')
      .slice(0, 7);
    const f = d.split(' ')[1];
    const n = f.lastIndexOf('/');
    const name = f.slice(n + 1);
    return {
      name,
      hash: e
    };
  });
  return c;
};
const getSubCommitInfo = () => {
  const branches = getSubBranch();
  const hashes = getSubHash();
  return hashes.map((o) => {
    const _exsist = branches.find((i) => i.name === o.name);
    if (_exsist) {
      return {
        ...o,
        ..._exsist
      };
    }
    return o;
  });
};
const getMainCommitInfo = () => {
  const str_branch = execSync('git rev-parse --abbrev-ref HEAD')
    .toString()
    .replace(/\s+/, '');
  const str_hash = execSync('git rev-parse --short HEAD').toString().replace(/\s+/, '');
  return `${str_branch}&${str_hash}`;
};
const getSubCommitInfoStr = () => {
  const subInfos = getSubCommitInfo();
  let str = '';
  if (subInfos.length) {
    subInfos.forEach((i) => {
      str += `&${i.name}&${i.branch}&${i.hash}`;
    });
  }
  return str;
};

getCommitInfo = () => {
  if (getSubCommitInfoStr()) {
    return `${getMainCommitInfo()}@${getSubCommitInfoStr()}`;
  }
  return `${getMainCommitInfo()}`;
};

module.exports = getCommitInfo;
