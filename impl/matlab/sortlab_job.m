function text = sortlab_job(algoId, inputFile, warmups, repeats)
%SORTLAB_JOB One run under the sortlab runner contract (see README.md).
%   Returns what the contract prints to stdout: the elapsed nanoseconds of each
%   timed run on line 1 and the sorted output of the last run on line 2.
%   Each algorithm lives in sorts/<algorithm_id_with_underscores>.m and is a
%   function a = name(a) on a row vector of doubles (exact for 32-bit integers).
if isempty(regexp(algoId, '^[a-z0-9]+(-[a-z0-9]+)*$', 'once'))
    error('sortlab:args', 'invalid algorithm id: %s', algoId);
end
name = strrep(algoId, '-', '_');
if exist(fullfile(fileparts(mfilename('fullpath')), 'sorts', [name '.m']), 'file') ~= 2
    error('sortlab:unknown', 'unknown algorithm: %s', algoId);
end
sortFn = str2func(name);
data = sscanf(fileread(inputFile), '%f').';

% Warm-up and timed runs share one loop, so they go through the same call:
% MATLAB optimises per call site, and a separate warm-up loop would not warm
% the timed call. The warm-up times are simply dropped.
times = zeros(1, warmups + repeats);
a = data;
for r = 1:warmups + repeats
    % "+ 0" makes a private copy now. A plain `a = data` would share memory
    % and the sort's first write would copy the whole array inside the timing.
    a = data + 0;
    t = tic;
    a = sortFn(a);
    times(r) = round(toc(t) * 1e9);
end
times = times(warmups + 1:end);
text = sprintf('%s\n%s\n', strtrim(sprintf('%d ', times)), strtrim(sprintf('%d ', a)));
end
