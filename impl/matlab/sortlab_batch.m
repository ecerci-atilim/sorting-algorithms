function sortlab_batch(jobsFile)
%SORTLAB_BATCH Run many sortlab jobs in one MATLAB session.
%   MATLAB takes seconds to start, so tools/sortlab.py sends all the runs of a
%   test or of one benchmark size as a jobs file instead of starting MATLAB per run.
%   Each line: <algorithm-id> TAB <input-file> TAB <warmups> TAB <repeats> TAB <output-file>
%   Each output file receives what sortlab_job returns, or "error: <message>".
%   GNU Octave runs the same files (languages.json entry "octave").
addpath(fullfile(fileparts(mfilename('fullpath')), 'sorts'));
lines = regexp(fileread(jobsFile), '\r?\n', 'split');
jobs = cellfun(@(line) regexp(line, '\t', 'split'), lines(~cellfun(@isempty, lines)), ...
               'UniformOutput', false);
if ~exist('OCTAVE_VERSION', 'builtin')
    % Octave interprets every call the same way, so only MATLAB needs this.
    warm_up(jobs);
end
for k = 1:numel(jobs)
    f = jobs{k};
    try
        text = sortlab_job(f{1}, f{2}, str2double(f{3}), str2double(f{4}));
    catch err
        text = sprintf('error: %s\n', err.message);
    end
    fid = fopen(f{5}, 'w');
    fwrite(fid, text);
    fclose(fid);
end
end

function warm_up(jobs)
% MATLAB optimises a function over its first calls, per call site, and compiles
% the faster version in the background. A session's first jobs would otherwise
% be measured colder than the ones after them. So every sort in the file first
% runs untimed through the same path as a real job, on its first job's input;
% then the compiler gets a moment and each sort runs a few more times.
% Bad ids and inputs are skipped here and reported by their own job.
first = containers.Map();
for k = 1:numel(jobs)
    if ~isKey(first, jobs{k}{1})
        first(jobs{k}{1}) = jobs{k}{2};
    end
end
ids = keys(first);
for calls = [10 0 3]
    if calls == 0
        pause(1);
        continue
    end
    for k = 1:numel(ids)
        try
            sortlab_job(ids{k}, first(ids{k}), calls, 1);
        catch
        end
    end
end
end
