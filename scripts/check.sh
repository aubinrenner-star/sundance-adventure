#!/usr/bin/env bash
set -u
failed=0
for test in tests/*.cjs; do
  echo "Running $test"
  node "$test" || failed=1
done
exit "$failed"
