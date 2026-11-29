const { reverse, capitalize } = require('./utils');

console.log(`reverse('hello') = '${reverse('hello')}'`);
console.log(`reverse('héllo 👋') = '${reverse('héllo 👋')}'`);
console.log(`capitalize('hello world') = '${capitalize('hello world')}'`);
console.log(`capitalize('élan') = '${capitalize('élan')}'`);
