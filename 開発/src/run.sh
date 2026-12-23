printf '<script id="logic">\n%s\n</script>' "$(cat logic.js)" > t.html
export NUMA_HTML="$(cygpath -m "$PWD/t.html")"; node ../../test.js && node sim.js ${1:-120}
