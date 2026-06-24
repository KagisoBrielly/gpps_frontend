#!/usr/bin/env node
const { runSeaweed } = require('./seaweed')

runSeaweed().catch(error => {
  console.error(error)
  process.exit(1)
})
