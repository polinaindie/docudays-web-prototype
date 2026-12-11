#!/bin/bash
# usage: build_c.sh <body-name>  -> composes scripts/c_<body>.js and runs it
DD="$(cd "$(dirname "$0")" && pwd)"
cat $DD/scripts/_c/common.js $DD/scripts/_c/$1.js > $DD/scripts/c_$1.js
$DD/run.sh $DD/scripts/c_$1.js
